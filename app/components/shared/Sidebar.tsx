"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  LayoutDashboard,
  Package,
  Settings,
  Menu,
  X,
  User,
  StarOff,
  UserCog,
  Receipt,
} from "lucide-react";

const sidebarItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Products",
    href: "/products",
    icon: Package,
  },
    {
    title: "Users",
    href: "/user",
    icon: User,
  },
   {
    title: "Staff",
    href: "/staff",
    icon: UserCog,
  },
   {
    title: "Billing",
    href: "/billing",
    icon: Receipt,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);

  return (
    <>

      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4">
        <h1 className="text-base font-bold text-white">
          Electro Admin
        </h1>

        <button
          onClick={() => setOpen(true)}
          className="text-white"
        >
          <Menu size={24} />
        </button>
      </header>


      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}


      <aside
        className={`
          fixed top-0 left-0 z-50
          h-screen w-64
          bg-slate-950 border-r border-slate-800
          transition-transform duration-300

          ${open ? "translate-x-0" : "-translate-x-full"}

          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
     
          <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
            <div>
              <h1 className="text-xl font-bold text-white">
                Electro
              </h1>

              <p className="text-xs text-slate-400">
                Admin Panel
              </p>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="lg:hidden text-white"
            >
              <X size={22} />
            </button>
          </div>


          <nav className="flex-1 p-3 overflow-y-auto">
            <ul className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;

                const isActive = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`
                        flex items-center gap-3
                        px-3 py-2.5 rounded-xl
                        transition-all

                        ${
                          isActive
                            ? "bg-blue-600 text-white"
                            : "text-slate-300 hover:bg-slate-800"
                        }
                      `}
                    >
                      <Icon size={19} />

                      <span className="text-sm font-medium">
                        {item.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

     
          <div className="p-3 border-t border-slate-800">
            <div className="bg-slate-900 rounded-xl p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                A
              </div>

              <div>
                <h3 className="text-white text-sm font-medium">
                  Admin
                </h3>

                <p className="text-slate-400 text-xs">
                  admin@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}