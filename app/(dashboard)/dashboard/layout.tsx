import { DashNavbar } from "./_components/dash-nav";
import { WebNav } from "./_components/web-nav";
import WebpushrSidCapture from '@/components/custom-ui/webpushr-sid-capture';

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="relative z-20">
            <div className="">
                <DashNavbar />
            </div>

            <div className="md:flex h-full bg-cssWhite min-h-screen">
                <WebNav />
                <div className="flex-1 pt-18">
                    <div
                        className="bg-[whitesmoke] dark:bg-blackShade h-full rounded-md"
                    >
                        {children}
                    </div>
                </div>
            </div>
          
            <WebpushrSidCapture />
        </div>
    );
} 