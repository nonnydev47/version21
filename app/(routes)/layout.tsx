import Footer from '@/components/custom-ui/footer';
import { Navbar } from '@/components/custom-ui/navbar';

export default function RoutesLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>

            <Navbar />
            {children}
            <Footer />
        </>
    );
}