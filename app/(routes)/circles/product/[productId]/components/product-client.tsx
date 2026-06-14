'use client'

import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { ProductDTO } from '@/types/schemaTypes'
import Image from 'next/image'
import React, { useState } from 'react'

interface PageProps {
    product: ProductDTO
}

const PageClient: React.FC<PageProps> = ({ product }) => {
    const [current, setCurrent] = useState(0);
    const available = product.quantity > 0;
    return (
        <div className='min-h-screen px-4 xs:px-7 py-6 bg-cssWhite w-full space-y-4'>
            <h1 className='font-bold text-2xl border-b pb-2 text-blackShade'>
                Product Details
            </h1>
            <div>
                <div className='w-full px-2 h-[20rem] relative'>
                    <Image
                        alt={product?.name}
                        src={product.images[current]}
                        // width={200}
                        // height={200}
                        fill
                        className='relative w-full h-full object-cover object-center rounded-t-md'
                    />
                </div>
                {product.images.length > 0 && (
                    <div className="flex shrink-0 md:flex-row gap-2 overflow-x-auto p-2 bg-gray-300 rounded-b-md">
                        {product.images.map((img, idx) => (
                            <div
                                key={idx}
                                className={`relative w-16 h-16 rounded-md overflow-hidden cursor-pointer border ${idx === current ? "border-white border-2" : "border-transparent"}`}
                                onClick={() => setCurrent(idx)}
                            >
                                <Image src={img} alt={`thumbnail-${idx}`} fill className="object-cover" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* BADGE AND SKU */}
            <div className='flex items-center gap-3 font-medium text-sm text-muted-background'>
                <Badge className='items-center shrink-0 py-1 capitalize' variant={'secondary'}>
                    {product.category ?? 'N/A'}
                </Badge>
                {product.SKU &&
                    <p className='truncate grow'>
                        SKU : {product.SKU}
                    </p>
                }
            </div>

            <div>
                <h2 className='font-bold text-2xl font-inter text-blackShade'>{product.name}</h2>
                <p className='font-medium font-instrument'>by {product.user.username} </p>
            </div>

            <div className='flex items-center gap-x-2'>
                <div className={cn("h-3 w-3 rounded-full", available ? 'bg-green-500' : 'bg-red-500')} />
                <p className={cn('font-medium font-instrument text-sm', available ? 'text-green-500' : 'text-red-500')}>
                    {available ? `In Stock` : 'Out of stock'} {" "}
                    <span className='text-blackShade'>
                        {available && `(${product.quantity} available)`}
                    </span>
                </p>
            </div>
            <div>
                <h3 className='font-medium font-instrument pb-2'>Description</h3>
                <p>{product.description}</p>
            </div>
            <div className="mt-10 overflow-x-auto">
                <Table className="min-w-full border rounded-lg shadow-sm">
                    <TableHeader className="bg-gray-100">
                        <TableRow>
                            <TableHead className="text-left">Attribute</TableHead>
                            <TableHead className="text-left">Value</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[
                            ["Type", product.type],
                            ["Brand", product.brand ?? "N/A"],
                            ["Model", product.model ?? "N/A"],
                            ["Condition", product.condition],
                            ["Category", product.category],
                            ["Sub Category", product.subCategory],
                            ["SKU", product.SKU ?? "N/A"],
                            ["Barcode", product.barcode ?? "N/A"],
                            ["Barcode Number", product.barcodeNumber ?? "N/A"],
                            ["QR Code", product.qrCode ?? "N/A"],
                            ["Material", product.material ?? "N/A"],
                            ["Dimensions", product.dimensions ?? "N/A"],
                            ["Manufacturing Date", product.manufacturingDate ?? "N/A"],
                            ["Batch Number", product.batchNumber ?? "N/A"],
                            ["Expiry Date", product.expiryDate ?? "N/A"],
                            ["Shipping Weight", product.shippingWeight ?? "N/A"],
                            ["Shipping Method", product.shippingMethod ?? "N/A"],
                            ["Shipping Cost", product.shippingCost ?? "N/A"],
                            ["Delivery Time", product.deliveryTime ?? "N/A"],
                            ["Return Policy", product.returnPolicy ?? "N/A"],
                            ["Access Method", product.accessMethod ?? "N/A"],
                            ["Minimum Order", product.minimumOrder ?? "N/A"],
                            ["Warranty", product.warranty ?? "N/A"],
                            ["Published", product.published ? "Yes" : "No"],
                            ["Colors", product.colors.join(", ") || "N/A"],
                            ["Sizes", product.sizes.join(", ") || "N/A"],
                            ["Technical Specs", product.technicalSpecifications.join(", ") || "N/A"],
                            ["Special Features", product.specialFeatures.join(", ") || "N/A"],
                            ["Compatibility", product.compatibility.join(", ") || "N/A"],
                            ["Certifications", product.certifications.join(", ") || "N/A"],
                            ["Audience Demographics", product.audienceDemographics.join(", ") || "N/A"],
                        ].map(([field, value]) => (
                            <TableRow key={field}>
                                <TableCell className="font-medium">{field}</TableCell>
                                <TableCell>{value}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

export default PageClient