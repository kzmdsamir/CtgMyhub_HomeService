export default function Footer() {
  return (
    <footer className="bg-card-dark border-t border-divider-gray mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 gradient-purple bg-clip-text text-transparent">
              ServiceMarket
            </h3>
            <p className="text-text-white opacity-75">
              Connecting customers with trusted local service providers.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-text-white">Quick Links</h4>
            <ul className="space-y-2 text-text-white opacity-75">
              <li><a href="/search" className="hover:text-gold-accent transition-colors">Search Providers</a></li>
              <li><a href="/dashboard" className="hover:text-gold-accent transition-colors">My Bookings</a></li>
              <li><a href="/auth/register" className="hover:text-gold-accent transition-colors">Become a Provider</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-text-white">Support</h4>
            <ul className="space-y-2 text-text-white opacity-75">
              <li><a href="#" className="hover:text-gold-accent transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-gold-accent transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-gold-accent transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-divider-gray text-center text-text-white opacity-50">
          <p>&copy; 2025 ServiceMarket. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

