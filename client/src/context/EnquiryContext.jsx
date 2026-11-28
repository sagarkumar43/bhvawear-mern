import { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import QuoteModal from '../components/QuoteModal';
import CallbackModal from '../components/CallbackModal';
import { useSite } from './SiteContext';

const EnquiryContext = createContext({ openQuote: () => {}, openCallback: () => {} });

/**
 * useEnquiry().openQuote(productId)     -> "Get a Price / Quote" modal
 * useEnquiry().openCallback(productId?) -> "Request To Call Back" modal
 * Usable from any component (product cards, details page, CTAs…).
 */
export const useEnquiry = () => useContext(EnquiryContext);

export function EnquiryProvider({ children }) {
  const quoteRef = useRef(null);
  const callbackRef = useRef(null);
  const navigate = useNavigate();
  const { getProductById } = useSite();

  const openQuote = useCallback(id => {
    const product = getProductById(id);
    if (!product) { navigate('/enquiry'); return; }
    quoteRef.current?.open(product);
  }, [navigate, getProductById]);

  const openCallback = useCallback(id => {
    callbackRef.current?.open(id ? getProductById(id) : null);
  }, [getProductById]);

  const value = useMemo(() => ({ openQuote, openCallback }), [openQuote, openCallback]);

  return (
    <EnquiryContext.Provider value={value}>
      {children}
      <QuoteModal ref={quoteRef} />
      <CallbackModal ref={callbackRef} />
    </EnquiryContext.Provider>
  );
}
