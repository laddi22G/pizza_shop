import React, { useState, useEffect } from 'react';
import useMenu from '../hooks/useMenu';

export default function OrderForm({ onAddItem, cartItemsCount, theme, isMobile }) {
  const { menu, loading, error } = useMenu();

  const categories = Object.keys(menu || {});
  const [activeCategory, setActiveCategory] = useState("");
  const [activeItem, setActiveItem] = useState("");
  const [activeSize, setActiveSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Hook 1: Automatically sets the first category on load
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }
  }, [menu, categories, activeCategory]);

  const items = activeCategory ? Object.keys(menu[activeCategory] || {}) : [];

  // Hook 2: Fires when Category shifts -> Sets the first available item string key cleanly
  useEffect(() => {
    if (items.length > 0) {
      setActiveItem(items[0]);
    } else {
      setActiveItem("");
    }
  }, [activeCategory, menu]);

  const itemDetails = activeCategory && activeItem ? menu[activeCategory]?.[activeItem] : { description: "", sizes: {} };
  const sizes = Object.keys(itemDetails?.sizes || {});

  // Hook 3: FIXED - Fires when Item shifts -> Safely forces selection to the first size variant string key
  useEffect(() => {
    if (sizes.length > 0) {
      setActiveSize(sizes[0]);
    } else {
      setActiveSize("");
    }
  }, [activeItem, activeCategory, menu]);

  const handleAddToOrder = () => {
    if (!activeItem || !activeSize || !itemDetails?.sizes?.[activeSize]) return;
    const unitPrice = itemDetails.sizes[activeSize];
    
    // SAFETY CLEANUP: Strips nested quote notations so they don't break string matches in your basket rows
    const cleanDisplaySize = activeSize.replace(/"/g, ' Inch').replace(/'/g, '');

    onAddItem({
      id: `${activeItem}-${activeSize.replace(/\s+/g, '')}-${Date.now()}`,
      name: activeItem,
      size: cleanDisplaySize, 
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity
    });
    setQuantity(1);
  };

  const panelStyle = { 
    backgroundColor: theme.panelBg, 
    borderColor: theme.panelBorder, 
    color: theme.textMain,
    width: '100%'
  };
  const inputStyle = { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textMain };

  if (loading) return <div style={{ ...styles.panel, ...panelStyle, textAlign: 'center', padding: '40px' }}>⏳ Connecting Menu Stream...</div>;
  if (error) return <div style={{ ...styles.panel, ...panelStyle, color: '#ff4d4d' }}>⚠️ Cloud Sync Error: {error}</div>;

  return (
    <div style={{ ...styles.panel, ...panelStyle }}>
      <h2 style={styles.title}>Place Order</h2>
      <p style={{ ...styles.subtitle, color: theme.textMuted }}>Add multiple items to your order</p>

      {/* 1. Category Selector Row */}
      <div style={{ ...styles.step, color: theme.textMain }}><span style={styles.badge}>1</span> Select Category</div>
      <div style={{ ...styles.tabContainer, overflowX: isMobile ? 'auto' : 'unset', paddingBottom: isMobile ? '6px' : '0px' }}>
        {categories.map(cat => (
          <button key={cat} type="button" onClick={() => setActiveCategory(cat)} style={activeCategory === cat ? styles.tabActive : { ...styles.tabInactive, backgroundColor: theme.inputBg, color: theme.textMuted, border: `1px solid ${theme.inputBorder}` }}>
            {cat === "Pizza" ? "🍕 " : cat === "Burgers" ? "🍔 " : ""} {cat}
          </button>
        ))}
      </div>

      {/* 2. Custom Select Item Dropdown Box */}
      <div style={{ ...styles.step, color: theme.textMain }}><span style={styles.badge}>2</span> Select Item</div>
      <select value={activeItem} onChange={(e) => setActiveItem(e.target.value)} style={{ ...styles.dropdown, ...inputStyle }}>
        {items.map(name => <option key={name} value={name}>{name}</option>)}
      </select>

      <div style={{ ...styles.infoCard, backgroundColor: theme.inputBg, borderColor: '#4caf50' }}>
        <div style={{ fontWeight: 'bold', color: theme.textMain }}>{activeItem || "Select Item"} <span style={styles.vegTag}>● Veg</span></div>
        <div style={{ ...styles.descText, color: theme.textMuted }}>{itemDetails?.description || "No description provided."}</div>
      </div>

      {/* 3. Horizontal Sizing Mode Option Selector Cards */}
      <div style={{ ...styles.step, color: theme.textMain }}><span style={styles.badge}>3</span> Select Size / Variant</div>
      <div style={{
        ...styles.gridContainer,
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(auto-fit, minmax(100px, 1fr))' : 'repeat(auto-fit, minmax(140px, 1fr))'
      }}>
        {sizes.map(sizeKey => {
          const safeDisplayLabel = sizeKey.replace(/\\"/g, '"');
          
          return (
            <div 
              key={sizeKey} 
              onClick={() => setActiveSize(sizeKey)} 
              style={activeSize === sizeKey ? { ...styles.gridCardActive, borderColor: theme.cardActiveBorder, color: theme.textMain, backgroundColor: theme.inputBg } : { ...styles.gridCard, backgroundColor: theme.cardInactive, borderColor: theme.inputBorder, color: theme.textMain }}
            >
              <div style={{ fontSize: '13px', fontWeight: '500' }}>{safeDisplayLabel}</div>
              <div style={styles.priceTag}>₹{itemDetails?.sizes?.[sizeKey] || 0}</div>
            </div>
          );
        })}
      </div>

      {/* 4. Manual Counter Matrix */}
      <div style={{ ...styles.step, color: theme.textMain }}><span style={styles.badge}>4</span> Quantity</div>
      <div style={styles.qtyRow}>
        <button style={{ ...styles.qtyBtn, backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textMain }} onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
        <div style={{ ...styles.qtyValue, color: theme.textMain }}>{quantity}</div>
        <button style={{ ...styles.qtyBtn, backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textMain }} onClick={() => setQuantity(q => q + 1)}>+</button>
      </div>

      {/* Baseline Estimates Bar */}
      <div style={{ ...styles.estimationBar, borderTopColor: theme.panelBorder }}>
        <div>
          <div style={{ ...styles.itemTotalLabel, color: theme.textMuted }}>ITEM TOTAL</div>
          <div style={{ ...styles.totalValue, color: theme.textMain }}>
            ₹{((itemDetails?.sizes?.[activeSize] || 0) * quantity).toFixed(2)}
          </div>
        </div>
        <button onClick={handleAddToOrder} style={styles.actionBtn}>+ Add to Order</button>
      </div>
    </div>
  );
}

const styles = {
  panel: { padding: '24px', borderRadius: '14px', boxSizing: 'border-box', border: '1px solid' },
  title: { fontSize: '20px', margin: 0, fontWeight: '600' },
  subtitle: { fontSize: '13px', margin: '4px 0 20px 0' },
  step: { fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' },
  badge: { backgroundColor: '#e53935', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', marginRight: '8px' },
  tabContainer: { display: 'flex', gap: '8px', marginBottom: '20px', whiteSpace: 'nowrap', scrollbarWidth: 'none' },
  tabInactive: { border: 'none', padding: '10px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', transition: 'all 0.2s ease', flexShrink: 0 },
  tabActive: { backgroundColor: '#e53935', border: 'none', color: '#fff', padding: '10px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', flexShrink: 0 },
  dropdown: { width: '100%', padding: '12px', border: '1px solid', borderRadius: '8px', marginBottom: '10px', outline: 'none', fontSize: '14px' },
  infoCard: { padding: '12px', borderRadius: '8px', marginBottom: '20px', borderLeft: '4px solid' },
  vegTag: { color: '#4caf50', fontSize: '11px', marginLeft: '6px', fontWeight: 'bold' },
  descText: { fontSize: '12px', marginTop: '4px', lineHeight: '1.4' },
  gridContainer: { gap: '12px', marginBottom: '20px' },
  gridCard: { border: '1px solid', padding: '14px', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '65px' },
  gridCardActive: { border: '2px solid', padding: '13px', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', boxShadow: '0 0 12px rgba(229,57,53,0.15)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '65px' },
  priceTag: { fontSize: '15px', fontWeight: 'bold', color: '#ff4d4d', marginTop: '4px' },
  qtyRow: { display: 'flex', alignItems: 'center', gap: '15px' },
  qtyBtn: { width: '36px', height: '36px', border: '1px solid', fontSize: '18px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s ease' },
  qtyValue: { fontSize: '18px', fontWeight: 'bold', width: '20px', textAlign: 'center' },
  estimationBar: { marginTop: '25px', borderTop: '1px solid', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  itemTotalLabel: { fontSize: '11px', fontWeight: 'bold', letterSpacing: '0.5px' },
  totalValue: { fontSize: '24px', fontWeight: 'bold' },
  actionBtn: { backgroundColor: '#4caf50', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', boxShadow: '0 4px 10px rgba(76,175,80,0.2)' }
};
