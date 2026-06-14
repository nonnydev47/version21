
import { getUserCached } from '@/lib/server/getUserCached'
import { ProductPageClient } from './_components/product-client'
import { createClient } from '@/utils/supabase/server'

const ProductPage = async () => {

    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser()

    const rootUser = user
        ? await getUserCached(user.id)
        : null

    return (
        <div className=''>
            <ProductPageClient userDetails={rootUser} />
        </div>
    )
}

export default ProductPage
