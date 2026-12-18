import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { apiFetch } from "../services/api";

function Card() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    apiFetch("/api/products?featured=true")
      .then((data) => setProducts((data.products || []).slice(0, 4)))
      .catch(() => setProducts([]));
  }, []);

  return (
    <div className="container my-5">
      <h2 className="text-center mb-4">Our Jewellery Collection</h2>
      <div className="row g-4">
        {products.map((product) => (
          <div className="col-sm-6 col-lg-3" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default Card;
