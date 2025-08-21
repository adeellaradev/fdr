import React from "react";
import { Head, usePage } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { BreadcrumbItem } from "@/types";
import { MapPin } from "lucide-react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: "Network Map",
    href: "/network/map",
    icon: MapPin,
  },
];

export default function MapPage() {
  const { props } = usePage<{ message: string }>(); // <-- message comes from controller

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Network Map" />

      <div className="px-6">
        <div className="flex items-center gap-2 py-4">
          <Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        <h1 className="text-2xl font-bold mb-4">🌍 Network Map</h1>

        <p className="text-lg text-gray-700">{props.message}</p>
      </div>
    </AppLayout>
  );
}
