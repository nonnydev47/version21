import React from 'react'
import PageClient from './components/product-client';
import { getProduct } from '@/app/actions/getProduct';

const IndividualProductPage = async (props: {
    params: Promise<{ productId: string }>;
}) => {
    const { productId } = await props.params; // 👈 await first
    const product = await getProduct(productId);
    if (!product) return null

    return (
        <div className='pb-14'>
            <PageClient product={product} />
        </div>
    )
};

export default IndividualProductPage;
