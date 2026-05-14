import ProductForm from "@/app/components/products/ProductForm";

interface Product {
    id: string;
    brand: string;
    category: string;
    stock: number;
    status: string;
    name: string;
    price: number;
    description: string;
    images: string[];
}

export default async function EditProductPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {

    const { id } = await params;

    const response = await fetch(
        `http://localhost:3000/api/v1/products/edit/${id}`,
        {
            cache: "no-store",
        }
    );

    if (!response.ok) {
        return (
            <div>
                Product not found
            </div>
        );
    }

    const data = await response.json();

    const product: Product = data.product ?? data;

    return (
        <ProductForm
            mode="edit"
            initialData={product}
        />
    );
}
