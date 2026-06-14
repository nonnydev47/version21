// fetchActions/getProduct.ts
import prismadb from '@/lib/prismadb';
import { ProductDTO } from '@/types/schemaTypes';

export const getProduct = async (
  productId: string
): Promise<ProductDTO | null> => {
  const product = await prismadb.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      clerkId: true,
      userId: true,
      type: true,
      name: true,
      description: true,
      brand: true,
      model: true,
      condition: true,
      category: true,
      subCategory: true,
      SKU: true,
      barcode: true,
      barcodeNumber: true,
      qrCode: true,
      material: true,
      dimensions: true,
      manufacturingDate: true,
      batchNumber: true,
      expiryDate: true,
      shippingWeight: true,
      shippingMethod: true,
      shippingCost: true,
      deliveryTime: true,
      returnPolicy: true,
      accessMethod: true,
      quantity: true,
      minimumOrder: true,
      warranty: true,
      published: true,
      createdAt: true,
      updatedAt: true,
      // media
      images: true,
      videoLink: true,
      embedLink: true,
      embedAffiliateLink: true,
      SEO: true,
      colors: true,
      sizes: true,
      technicalSpecifications: true,
      specialFeatures: true,
      compatibility: true,
      certifications: true,
      audienceDemographics: true,
      user: {
        select: {
          username: true,
          clerkId: true,
          email: true,
          id: true,
          phoneNumber: true,
        },
      },
    },
  });

  return product;
};
