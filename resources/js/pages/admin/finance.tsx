import { Breadcrumbs } from "@/components/breadcrumbs";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Head } from "@inertiajs/react";
import { BankIcon } from "@shopify/polaris-icons";
import { Landmark, SettingsIcon } from "lucide-react";

export default function Finance(): JSX.Element {
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Finance',
      href: '/finance',
      icon: BankIcon,
    },
  ];

  const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
  const IconComponent = iconFromBreadcrumb ?? SettingsIcon;

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Finance" />
      <div className="px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 bg-grey-50 py-2">
              <IconComponent className="w-6 h-6 fill-black dark:fill-white" />
              <Breadcrumbs breadcrumbs={breadcrumbs} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
