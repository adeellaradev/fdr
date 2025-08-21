import { Breadcrumbs } from '@/components/breadcrumbs'
import AppLayout from '@/layouts/app-layout'
import SettingsLayout from '@/layouts/settings/layout'
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react'
import { Settings2, SettingsIcon } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Module Settings',
        href: '/company/settings',
        icon: Settings2,
    },
];

const iconFromBreadcrumb = breadcrumbs?.[0]?.icon;
const IconComponent = iconFromBreadcrumb ?? SettingsIcon;


const module = () => {
  return (
    <AppLayout breadcrumbs={breadcrumbs}>

      <div className="flex items-center gap-2 bg-grey-50 px-4 pt-3">
          <IconComponent className="w-5 h-5 text-black dark:text-white" />
          <Breadcrumbs breadcrumbs={breadcrumbs} />
      </div>

      <SettingsLayout>
        <Head title="Module Settings" />
        <section className=" bg-white dark:bg-black rounded-xl shadow p-6">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Marketing Module</h2>
        <p className="text-gray-600 dark:text-white mb-6">
            This module provides tools to manage campaigns, track performance, and
            automate marketing workflows. Seamlessly integrate your marketing strategies
            within the platform to improve customer engagement and ROI.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium text-gray-700 dark:text-white mb-2">Campaign Management</h3>
            <p className="text-sm text-gray-600 dark:text-white">
                Create, schedule, and manage multi-channel marketing campaigns from one dashboard.
            </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium text-gray-700 dark:text-white mb-2">Analytics & Reporting</h3>
            <p className="text-sm text-gray-600 dark:text-white">
                Gain insights into campaign performance with real-time metrics and reports.
            </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium text-gray-700 dark:text-white mb-2">Automation</h3>
            <p className="text-sm text-gray-600 dark:text-white">
                Set up automated workflows for email, SMS, and push notifications.
            </p>
            </div>
        </div>
        </section>
      </SettingsLayout>
    </AppLayout>
  )
}

export default module
