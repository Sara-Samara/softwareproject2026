import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/utils/helpers';
import Button from '@/components/common/Button';
import { Link } from 'react-router-dom';

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCartStore();

  const handlePlaceOrder = () => {
    alert('Order placed successfully! (Demo)');
    clearCart();
  };

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-stone-800 mb-6">Checkout</h1>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="font-semibold text-stone-800 mb-4">Order Summary</h2>
          {items.map((item) => (
            <div key={item.artworkId} className="flex justify-between py-2 border-b border-stone-100">
              <span>{item.title} x {item.quantity}</span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between mt-4 pt-2 font-semibold">
            <span>Total</span>
            <span className="text-gallery-600">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        <Button onClick={handlePlaceOrder} className="w-full">
          Place Order (Demo)
        </Button>

        <Link to="/cart" className="block text-center text-sm text-stone-500 mt-4 hover:text-stone-700">
          ← Back to Cart
        </Link>
      </div>
    </div>
  );
}