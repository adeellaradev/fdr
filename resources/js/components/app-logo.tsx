import { useSidebar } from "@/components/ui/sidebar";

export default function AppLogo() {
    const { state } = useSidebar();
    const isCollapsed = state === "collapsed";

    return (
        <>
        {isCollapsed ? (
            <img
            src="/logo/favicon.png"
            alt="Logo Icon"
            className="h-7 w-7 transition-all duration-200 ease-in-out mx-auto object-contain"
            />
        ) : (
            <img
            src="/logo/logo.png"
            alt="Full Logo"
            className="max-h-8 transition-all duration-200 ease-in-out"
            />
        )}
        </>
    );
}
