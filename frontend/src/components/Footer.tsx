import React from 'react';
import { Terminal, ShieldCheck, Cpu } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white font-bold">
                ⚡
              </div>
              <span className="font-bold text-lg text-white">DevStore</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated E-Commerce Platform engineered as a cloud-native reference architecture for Docker, Kubernetes, Jenkins CI/CD, and Nginx edge routing.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">
              Store Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/products" className="hover:text-teal-400 transition">All Products</a></li>
              <li><a href="/products?featured=true" className="hover:text-teal-400 transition">Featured Gear</a></li>
              <li><a href="/cart" className="hover:text-teal-400 transition">Shopping Bag</a></li>
              <li><a href="/dashboard/orders" className="hover:text-teal-400 transition">Order Status</a></li>
            </ul>
          </div>

          {/* DevOps Architecture */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">
              DevOps Stack
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-teal-400" /> Docker & Docker Compose</li>
              <li className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-teal-400" /> Kubernetes & Ingress</li>
              <li className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-teal-400" /> Jenkins CI/CD Automated Pipelines</li>
              <li className="flex items-center gap-1.5">⚡ Nginx Edge Gateway & Routing</li>
            </ul>
          </div>

          {/* Demo Credentials */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-xs tracking-wider uppercase">
              Seed Access
            </h4>
            <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700 space-y-2 text-[11px] font-mono">
              <div>
                <span className="text-teal-400 font-bold block">Admin:</span>
                <span className="text-slate-300">admin@ecommerce.local</span>
                <span className="text-slate-500 block">AdminPassword123!</span>
              </div>
              <div className="pt-1 border-t border-slate-700/60">
                <span className="text-emerald-400 font-bold block">Customer:</span>
                <span className="text-slate-300">customer@ecommerce.local</span>
                <span className="text-slate-500 block">Customer123!</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Automated E-Commerce Deployment Platform. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>All systems operational & healthy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
