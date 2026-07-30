import React from 'react';

export default function Receipt({ 
  cart, totals, activeInvoice, hasInvoice, 
  customerName, setCustomerName, customerPhone, setCustomerPhone, 
  specialDiscount, setSpecialDiscount, onRemoveItem, onClearAll, 
  onBillOrder, isSaving, theme, isMobile 
}) {
  const currentTimestamp = new Date();
  const dateStr = currentTimestamp.toLocaleDateString('en-GB');
  const timeStr = currentTimestamp.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  }).toLowerCase();

  const handleCheckoutValidation = () => {
    if (!customerName.trim()) {
      alert("⚠️ Cashier Input Required: Customer Name is mandatory before making a bill!");
      return;
    }
    onBillOrder();
  };

  const panelStyle = { backgroundColor: theme.panelBg, borderColor: theme.panelBorder, color: theme.textMain };
  const inputStyle = { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textMain };

  return (
    <div style={{ ...styles.container, width: isMobile ? '100%' : '460px' }}>
      {/* 👤 Section 1: Cashier Input Panel */}
      <div style={{ ...styles.cartReview, ...panelStyle }}>
        <div style={{ ...styles.panelHeader, borderBottomColor: theme.panelBorder }}>👤 Customer Profile & Discounts</div>
        
        <label style={{ ...styles.inputLabel, color: theme.textMuted }}>Customer Name <span style={{color: '#ff4d4d'}}>* Mandatory</span></label>
        <input type="text" placeholder="Enter Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={{ ...styles.textInput, ...inputStyle }} />

        <label style={{ ...styles.inputLabel, color: theme.textMuted }}>Phone Number <span style={{color: theme.textMuted}}>— Optional</span></label>
        <input type="tel" maxLength="10" placeholder="Enter 10-Digit Mobile" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))} style={{ ...styles.textInput, ...inputStyle }} />

        <label style={{ ...styles.inputLabel, color: theme.textMuted }}>Special Flat Discount (₹)</label>
        <input type="number" min="0" max={totals.subtotal} placeholder="Enter Flat Off Amount" value={specialDiscount || ''} onChange={(e) => setSpecialDiscount(Math.max(0, parseFloat(e.target.value) || 0))} style={{ ...styles.textInput, ...inputStyle }} disabled={cart.length === 0} />
      </div>

      {/* 📋 Section 2: Active Cart Display */}
      <div style={{ ...styles.cartReview, ...panelStyle }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <div style={{ fontWeight: 'bold', fontSize: '14px', color: theme.textMain }}>📋 Current Order Bucket ({cart.length} items)</div>
          {cart.length > 0 && <button onClick={onClearAll} style={styles.clearBtn}>Clear All</button>}
        </div>

        {cart.length === 0 ? (
          <div style={{ ...styles.emptyCart, color: theme.textMuted }}>No items added yet. Configure products on the left panel.</div>
        ) : (
          cart.map((item, idx) => (
            <div key={item.id} style={{ ...styles.cartRow, borderBottomColor: theme.panelBorder }}>
              <div style={{ fontSize: '13px', color: theme.textMain, paddingRight: '10px', flex: 1, wordBreak: 'break-word' }}>
                {idx + 1}. {item.name} <span style={{ color: theme.textMuted, fontSize: '11px', display: 'block', marginTop: '2px' }}>{item.size} x{item.quantity}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: theme.textMain }}>₹{item.totalPrice.toFixed(2)}</span>
                <button onClick={() => onRemoveItem(item.id)} style={styles.removeRowBtn}>✕</button>
              </div>
            </div>
          ))
        )}

        <div style={{ ...styles.cartSubtotalRow, color: theme.textMuted }}>
          <span>Subtotal (Gross)</span>
          <span style={{ fontWeight: 'bold', color: theme.textMain }}>₹{totals.subtotal.toFixed(2)}</span>
        </div>
      </div>

      {/* 📄 Section 3: Thermal Receipt Preview */}
      <div style={{ ...styles.thermalCard, ...panelStyle }}>
        <div style={styles.tableHeaderRow}>LIVE RECEIPT BREAKDOWN</div>
        <div style={styles.thermalReceipt}>
          <div style={styles.brandTitle}>🔸 TOHAR'S PIZZA SHOP 🔸</div>
          <div style={styles.brandSubtitle}>TAX INVOICE</div>
          
          <div style={styles.dashedDivider} />
          
          <div style={styles.invoiceMetaRow}>
            <div>INVOICE NO<br /><span style={styles.boldText}>TPS-{activeInvoice.number}</span></div>
            <div style={{ textAlign: 'right' }}>DATE & TIME<br /><span style={styles.boldText}>{dateStr}<br />{timeStr}</span></div>
          </div>

          <div style={{...styles.invoiceMetaRow, marginTop: '6px', borderTop: '1px dashed #eee', paddingTop: '6px'}}>
            <div style={{ wordBreak: 'break-all', marginRight: '6px' }}>CUSTOMER: <span style={styles.boldText}>{hasInvoice ? activeInvoice.customer.name : (customerName || '----------')}</span></div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>PHONE: <span style={styles.boldText}>{hasInvoice ? activeInvoice.customer.phone : (customerPhone || 'Not Have')}</span></div>
          </div>

          <div style={styles.dashedDivider} />

          {(hasInvoice ? activeInvoice.items : cart).length === 0 ? (
            <div style={{ textAlign: 'center', padding: '15px 0', color: '#999', fontSize: '12px' }}>[ Empty Invoice ]</div>
          ) : (
            (hasInvoice ? activeInvoice.items : cart).map((item, idx) => (
              <div key={idx} style={styles.billItemLine}>
                <div style={{ flex: 2, fontWeight: 'bold', wordBreak: 'break-word', paddingRight: '4px' }}>
                  {item.name} <span style={{ fontSize: '10px', color: '#666', display: 'block' }}>{item.size}</span>
                </div>
                <div style={{ flex: 1.5, textAlign: 'center', fontSize: '11px', whiteSpace: 'nowrap' }}>{item.quantity} × ₹{item.unitPrice}</div>
                <div style={{ flex: 1.2, textAlign: 'right', fontWeight: 'bold' }}>₹{item.totalPrice.toFixed(2)}</div>
              </div>
            ))
          )}

          <div style={styles.dashedDivider} />

          <div style={styles.summaryRow}><span>SUBTOTAL (GROSS)</span><span style={styles.boldText}>₹{(hasInvoice ? activeInvoice.totals.subtotal : totals.subtotal).toFixed(2)}</span></div>
          <div style={{...styles.summaryRow, color: '#e53935', marginBottom: '0px'}}>
            <span>SPECIAL DISCOUNT ({(hasInvoice ? activeInvoice.totals.discPercent : totals.discPercent).toFixed(1)}%)</span>
            <span>-₹{(hasInvoice ? activeInvoice.totals.discount : totals.discount).toFixed(2)}</span>
          </div>
          
          <div style={styles.dashedDivider} />
          
          <div style={styles.grandTotalRow}>
            <span>TOTAL NET DUE</span>
            <span style={{ color: '#4caf50' }}>₹{(hasInvoice ? activeInvoice.totals.total : totals.total).toFixed(2)}</span>
          </div>
          
          <div style={styles.dashedDivider} />
        </div>

        <div style={styles.actionButtonGroup}>
          <button disabled={cart.length === 0 || isSaving} style={{ ...styles.billBtn, backgroundColor: !customerName.trim() || cart.length === 0 ? '#444' : '#4caf50' }} onClick={handleCheckoutValidation}>
            {isSaving ? "Syncing..." : "🧾 Bill Order"}
          </button>
          <button disabled={isSaving} style={styles.cancelBtn} onClick={onClearAll}>
            ❌ Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '20px', boxSizing: 'border-box', maxWidth: '100%' },
  clearBtn: { background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontSize: '12px' },
  cartReview: { padding: '20px', borderRadius: '14px', border: '1px solid', boxSizing: 'border-box' },
  panelHeader: { fontWeight: 'bold', fontSize: '14px', marginBottom: '15px', color: '#ff4d4d', borderBottom: '1px solid', paddingBottom: '8px' },
  inputLabel: { display: 'block', fontSize: '12px', marginBottom: '6px', fontWeight: '500' },
  textInput: { width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid', borderRadius: '8px', marginBottom: '14px', fontSize: '13px', outline: 'none' },
  emptyCart: { padding: '20px', fontSize: '13px', textAlign: 'center', fontStyle: 'italic' },
  cartRow: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid', alignItems: 'center' },
  removeRowBtn: { background: 'transparent', border: 'none', color: '#555', cursor: 'pointer', padding: '4px 8px', fontSize: '14px' },
  cartSubtotalRow: { display: 'flex', justifyContent: 'space-between', margin: '15px 0 5px 0', fontSize: '14px' },
  thermalCard: { borderRadius: '14px', border: '1px solid', boxSizing: 'border-box' },
  tableHeaderRow: { fontWeight: 'bold', fontSize: '12px', color: '#666', padding: '20px 20px 0 20px', letterSpacing: '0.5px' },
  thermalReceipt: { backgroundColor: '#fff', padding: '16px', borderRadius: '8px', fontFamily: '"Courier New", Courier, monospace', fontSize: '13px', color: '#111', margin: '12px 16px', boxShadow: '0 4px 15px rgba(0,0,0,0.15)', boxSizing: 'border-box' },
  brandTitle: { textAlign: 'center', fontWeight: 'bold', fontSize: '14px' },
  brandSubtitle: { textAlign: 'center', fontSize: '11px', color: '#555', marginTop: '2px' },
  dashedDivider: { borderTop: '1px dashed #bbb', margin: '12px 0' },
  invoiceMetaRow: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#444', lineHeight: '1.4' },
  boldText: { fontWeight: 'bold', color: '#000' },
billItemLine: { display: 'flex', padding: '6px 0', alignItems: 'flex-start', fontSize: '12px' },summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#444', marginBottom: '4px' },grandTotalRow: { display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '14px', padding: '2px 0' },actionButtonGroup: { display: 'flex', gap: '12px', padding: '0 20px 20px 20px' },billBtn: { flex: 2, border: 'none', color: '#fff', padding: '14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', transition: 'background-color 0.2s' },cancelBtn: { flex: 1, backgroundColor: '#e53935', border: 'none', color: '#fff', padding: '14px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }};