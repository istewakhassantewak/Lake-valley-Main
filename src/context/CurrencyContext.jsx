import { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1.0, flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92, flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.78, flag: '🇬🇧' },
  AED: { code: 'AED', symbol: 'AED', name: 'UAE Dirham', rate: 3.67, flag: '🇦🇪' },
  BDT: { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', rate: 118.0, flag: '🇧🇩' },
};

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => {
    return localStorage.getItem('lake_valley_currency') || 'USD';
  });

  useEffect(() => {
    localStorage.setItem('lake_valley_currency', currency);
  }, [currency]);

  const setCurrency = (code) => {
    if (CURRENCIES[code]) {
      setCurrencyState(code);
    }
  };

  const formatPrice = (amountUSD) => {
    if (typeof amountUSD !== 'number' || isNaN(amountUSD)) return '$0';
    const curr = CURRENCIES[currency] || CURRENCIES.USD;
    const converted = amountUSD * curr.rate;

    if (curr.code === 'BDT') {
      return `${curr.symbol} ${Math.round(converted).toLocaleString('en-IN')}`;
    }
    if (curr.code === 'AED') {
      return `AED ${Math.round(converted).toLocaleString('en-US')}`;
    }

    return `${curr.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, currentCurrency: CURRENCIES[currency] || CURRENCIES.USD }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return ctx;
}
