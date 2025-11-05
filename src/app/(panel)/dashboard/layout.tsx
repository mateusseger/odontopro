import { Footer } from "./_components/footer"
import { SidebarDashboard } from "./_components/sidebar"

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <>
            <div className="flex flex-col min-h-screen">
                <SidebarDashboard>
                    {children}
                </SidebarDashboard>
                <Footer />
            </div>
        </>
    )
}