import React, { useState, useEffect } from 'react';
import { EXCEL_API_URL, THEME_PALETTES } from './config/constants';
import OrderForm from './components/OrderForm';
import Receipt from './components/Receipt';
import MenuManager from './components/MenuManager';
import useMenu from './hooks/useMenu';

export default function App() {
  const [cart, setCart] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [hasInvoice, setHasInvoice] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentView, setCurrentView] = useState("pos");
  
  const currentTheme = THEME_PALETTES[isDarkMode ? 'dark' : 'light'];
  const { menu, loading, error, addNewItem } = useMenu();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [specialDiscount, setSpecialDiscount] = useState(0);
  
  // Stored active invoice state structure
  const [invoiceSeed, setInvoiceSeed] = useState("1056");
  const [activeInvoice, setActiveInvoice] = useState({
    number: "1056",
    items: [],
    customer: { name: "", phone: "" },
    totals: { subtotal: 0, discount: 0, discPercent: 0, total: 0 }
  });

  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Core synchronization method: Requests the latest real invoice sequence directly from Excel rows
  const syncInvoiceSeedFromExcel = async () => {
    try {
      const response = await fetch(`${EXCEL_API_URL}?action=getLatestInvoiceSeed`);
      if (response.ok) {
        const data = await response.json();
        // The next invoice target equals your previous sheet entry incremental total + 1
        const nextAvailableInvoice = (parseInt(data.latestSeed, 10) + 1).toString();
        setInvoiceSeed(nextAvailableInvoice);
        setActiveInvoice(prev => ({ ...prev, number: nextAvailableInvoice }));
      }
    } catch (err) {
      console.error("Failed to parse remote cloud invoice sequence: ", err);
    }
  };

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    // Fetch seed from Excel on system initialize mount loops
    syncInvoiceSeedFromExcel();
    
    const savedTheme = localStorage.getItem('tps_dark_mode');
    if (savedTheme !== null) setIsDarkMode(savedTheme === 'true');
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(prev => {
      localStorage.setItem('tps_dark_mode', (!prev).toString());
      return !prev;
    });
  };

  const handleAddItem = (item) => {
    if (hasInvoice) setHasInvoice(false);
    setCart(prev => {
      const matchIdx = prev.findIndex(i => i.name === item.name && i.size === item.size);
      if (matchIdx > -1) {
        const next = [...prev];
        next[matchIdx].quantity += item.quantity;
        next[matchIdx].totalPrice = next[matchIdx].quantity * next[matchIdx].unitPrice;
        next[matchIdx].id = `${item.name}-${item.size}-${Date.now()}`;
        return next;
      }
      return [...prev, item];
    });
  };

  const handleBillOrderSubmit = async () => {
    if (cart.length === 0) return;
    setIsSaving(true);

    const itemsSummaryString = cart.map(i => `${i.name} (${i.size}) x${i.quantity}`).join(' | ');
    const verifiedPhoneString = customerPhone.trim().length === 10 ? customerPhone.trim() : "Not Provided";

    const invoicePayload = {
      invoiceNo: `TPS-${invoiceSeed}`,
      customerName: customerName.trim(),
      customerPhone: verifiedPhoneString,
      dateTime: new Date().toLocaleString('en-GB'),
      itemsSummary: itemsSummaryString,
      subtotal: subtotal.toFixed(2),
      discountGiven: `${specialDiscount.toFixed(2)} (${discPercent.toFixed(1)}%)`,
      total: total.toFixed(2)
    };

    try {
      await fetch(EXCEL_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(invoicePayload)
      });
      
      alert(`🎉 Invoice TPS-${invoiceSeed} logged straight into Excel Ledger cells!`);
      
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setSpecialDiscount(0);
      setHasInvoice(false);
      
      // Instantly query the cloud spreadsheet to update with the fresh ledger tracking indices
      await syncInvoiceSeedFromExcel();
    } catch (err) {
      alert("Network Sync Error: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const subtotal = cart.reduce((acc, i) => acc + i.totalPrice, 0);
  const discPercent = subtotal > 0 ? (specialDiscount / subtotal) * 100 : 0;
  const total = Math.max(0, subtotal - specialDiscount);

  const isMobile = windowWidth <= 960;

  return (
    <div style={{ ...styles.appContainer, backgroundColor: currentTheme.bg }}>
      <header style={{ ...styles.brandingHeader, borderBottomColor: currentTheme.headerBorder }}>
        <div style={{ ...styles.headerInner, flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '16px' : '0px', alignItems: 'center' }}>
          <div style={{ textAlign: isMobile ? 'center' : 'left' }}>
            <div style={{ ...styles.brandMain, color: currentTheme.textMain }}>🔺 TOHAR'S PIZZA</div>
            <div style={{ ...styles.brandSub, color: currentTheme.textMuted }}>100% Excel Integrated POS System</div>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={() => setCurrentView(currentView === "pos" ? "admin" : "pos")} 
              style={{
                backgroundColor: currentView === "pos" ? '#2196f3' : '#e53935',
                color: '#ffffff', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', boxShadow: '0 4px 10px rgba(0,0,0,0.15)', transition: 'all 0.2s ease'
              }}
            >
              {currentView === "pos" ? "⚙️ Manage Menu" : "🍕 Open Billing POS"}
            </button>
            <button onClick={toggleTheme} style={styles.themeToggleBtn}>
              {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
        </div>
      </header>

      <div style={{ 
        ...styles.workspaceLayout, 
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile || currentView === "admin" ? 'center' : 'flex-start'
      }}>
        {currentView === "admin" ? (
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <MenuManager theme={currentTheme} onAddItemToMenu={addNewItem} isMobile={isMobile} />
          </div>
        ) : (
          <>
            <div style={{ flex: 1, width: '100%', display: 'flex', justifyContent: 'center' }}>
              <OrderForm onAddItem={handleAddItem} cartItemsCount={cart.length} theme={currentTheme} isMobile={isMobile} />
            </div>
            <div style={{ flex: 1, width: '100%', display: 'flex', justifyContent: 'center' }}>
              <Receipt 
                cart={cart} totals={{ subtotal, discount: specialDiscount, discPercent, total }} activeInvoice={activeInvoice} hasInvoice={hasInvoice} 
                customerName={customerName} setCustomerName={setCustomerName} customerPhone={customerPhone} setCustomerPhone={setCustomerPhone} 
                specialDiscount={specialDiscount} setSpecialDiscount={setSpecialDiscount} onRemoveItem={(id) => setCart(prev => prev.filter(i => i.id !== id))} 
                onClearAll={() => { setCart([]); setCustomerName(""); setCustomerPhone(""); setSpecialDiscount(0); setHasInvoice(false); syncInvoiceSeedFromExcel(); }} 
                onBillOrder={handleBillOrderSubmit} isSaving={isSaving} theme={currentTheme} isMobile={isMobile}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  appContainer: { minHeight: '100vh', paddingBottom: '40px', transition: 'background-color 0.25s ease' },
  brandingHeader: { padding: '20px 40px', borderBottom: '1px solid', marginBottom: '20px', position: 'relative', zIndex: 10 },
  headerInner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 auto', width: '100%' },
  brandMain: { fontSize: '24px', fontWeight: 'bold', letterSpacing: '1px' },
  brandSub: { fontSize: '12px', marginTop: '4px' },
  themeToggleBtn: { backgroundColor: '#555', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' },
  workspaceLayout: { display: 'flex', gap: '32px', justifyContent: 'space-between', padding: '0 40px', width: '100%', boxSizing: 'border-box' }
};
