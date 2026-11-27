import { prisma } from '../../config/prisma.js';
import { NotFoundError, ConflictError } from '../../utils/errors.js';
import { Prisma } from '@prisma/client';

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price-asc' | 'price-desc' | 'newest' | 'name';
  featured?: boolean;
  includeInactive?: boolean;
}

export class ProductService {
  static async list(filters: ProductFilters) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, Math.min(100, filters.limit || 12));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (!filters.includeInactive) {
      where.isActive = true;
    }

    if (filters.featured !== undefined) {
      where.isFeatured = filters.featured;
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (filters.sortBy === 'price-asc') orderBy = { price: 'asc' };
    if (filters.sortBy === 'price-desc') orderBy = { price: 'desc' };
    if (filters.sortBy === 'name') orderBy = { name: 'asc' };
    if (filters.sortBy === 'newest') orderBy = { createdAt: 'desc' };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundError('Product not found');
    }
    return product;
  }

  static async getBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundError(`Product with slug '${slug}' not found`);
    }
    return product;
  }

  static async create(data: {
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    sku: string;
    imageUrl: string;
    categoryId: string;
    isFeatured?: boolean;
    isActive?: boolean;
  }) {
    const existingSku = await prisma.product.findUnique({
      where: { sku: data.sku },
    });
    if (existingSku) {
      throw new ConflictError('A product with this SKU already exists');
    }

    const existingSlug = await prisma.product.findUnique({
      where: { slug: data.slug },
    });
    if (existingSlug) {
      throw new ConflictError('A product with this slug already exists');
    }

    return prisma.product.create({
      data: {
        ...data,
        isFeatured: data.isFeatured ?? false,
        isActive: data.isActive ?? true,
      },
      include: { category: true },
    });
  }

  static async update(
    id: string,
    data: Partial<{
      name: string;
      slug: string;
      description: string;
      price: number;
      stock: number;
      sku: string;
      imageUrl: string;
      categoryId: string;
      isFeatured: boolean;
      isActive: boolean;
    }>
  ) {
    await this.getById(id);

    if (data.sku) {
      const existingSku = await prisma.product.findFirst({
        where: { sku: data.sku, NOT: { id } },
      });
      if (existingSku) {
        throw new ConflictError('A product with this SKU already exists');
      }
    }

    if (data.slug) {
      const existingSlug = await prisma.product.findFirst({
        where: { slug: data.slug, NOT: { id } },
      });
      if (existingSlug) {
        throw new ConflictError('A product with this slug already exists');
      }
    }

    return prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  static async delete(id: string) {
    await this.getById(id);
    return prisma.product.delete({
      where: { id },
    });
  }
}
