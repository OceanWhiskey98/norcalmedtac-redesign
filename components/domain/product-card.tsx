import { TrainingMedia } from "@/components/domain/training-media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency, type Merchandise } from "@/lib/data";

type ProductCardProps = {
  product: Merchandise;
};

function getExternalShoppingUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];
  const shoppingUrl = getExternalShoppingUrl(product.shoppingUrl);
  const isUnavailable =
    product.inventoryStatus === "outOfStock" || !shoppingUrl;
  const buttonLabel = !shoppingUrl
    ? "Coming Soon"
    : product.inventoryStatus === "outOfStock"
      ? "Not Available Yet"
      : "View Item";

  return (
    <Card className="flex h-full flex-col overflow-hidden" variant="interactive">
      <TrainingMedia
        alt={product.imageAlt || product.title}
        className="h-56 w-full"
        image={primaryImage}
        label={product.category}
      />
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <Badge tone="neutral">{product.category}</Badge>
        <div>
          <h3 className="text-xl font-semibold leading-tight text-charcoal">
            {product.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/62">
            {product.description}
          </p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">{formatCurrency(product.price)}</p>
            <p className="text-sm text-charcoal/64">
              {shoppingUrl ? "Available through the linked shop" : "Preview only"}
            </p>
          </div>
          <Button
            disabled={isUnavailable}
            href={isUnavailable ? undefined : shoppingUrl}
            variant="primary"
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}
