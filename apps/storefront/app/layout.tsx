import React from 'react';
import './globals.css';
import { StoreProvider } from '../components/context/StoreContext';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import CartDrawer from '../components/cart/CartDrawer';

export const metadata = {
  title: 'EMMA Sleep - Premium Luxury Mattresses',
  description: 'Shop the best memory foam, orthopedic, latex, and hybrid mattresses online in India. 100-night trial, 10-year warranty, free shipping.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-brand-light text-brand-dark antialiased">
        <StoreProvider>
          <Header />
          <CartDrawer />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
