export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className='max-w-[1300px] h-dvh xl:py-2 mt-[-4.5rem] mx-auto overflow-hidden'>
            {children}
        </div>
    )
}