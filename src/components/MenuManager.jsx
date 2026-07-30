import React, { useState, useEffect } from 'react';
import useMenu from '../hooks/useMenu';

export default function MenuManager({ theme, onAddItemToMenu, isMobile }) {
  const { menu, loading, updateExistingItem, deleteItem } = useMenu();
  const liveCategories = Object.keys(menu || {});

  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");
  const [variants, setVariants] = useState([{ size: "Standard", price: "" }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingKey, setEditingKey] = useState(null);
  const [editPriceState, setEditPriceState] = useState({});

  useEffect(() => {
    if (liveCategories.length > 0 && !category) {
      setCategory(liveCategories[0]);
    }
  }, [liveCategories, category]);

  const handleAddVariantRow = () => setVariants([...variants, { size: "", price: "" }]);
  const handleRemoveVariantRow = (idx) => setVariants(variants.filter((_, i) => i !== idx));
  const handleVariantChange = (idx, field, value) => {
    const updated = [...variants];
    updated[idx][field] = value;
    setVariants(updated);
  };

  const handleSubmitMenuForm = async (e) => {
    e.preventDefault();
    const finalCategory = category === "Custom" ? customCategory.trim() : category;
    if (!finalCategory || !itemName.trim() || variants.some(v => !v.size.trim() || !v.price)) {
      alert("⚠️ Complete all fields and assign prices.");
      return;
    }
    setIsSubmitting(true);
    const sizesMap = {};
    variants.forEach(v => { sizesMap[v.size.trim()] = parseFloat(v.price) || 0; });

    const success = await onAddItemToMenu(finalCategory, itemName.trim(), description.trim(), sizesMap);
    if (success) {
      setItemName(""); setDescription(""); setCustomCategory("");
      setVariants([{ size: "Standard", price: "" }]);
      setCategory(finalCategory);
      alert(`🎉 Saved item successfully into category: "${finalCategory}"`);
    }
    setIsSubmitting(false);
  };

  const startInlineEdit = (cat, name, sizesObj) => {
    setEditingKey(`${cat}-${name}`);
    setEditPriceState({ ...sizesObj });
  };

  const saveInlineEdit = async (cat, name, desc) => {
    const success = await updateExistingItem(cat, name, desc, editPriceState);
    if (success) setEditingKey(null);
  };

  const handleDeleteClick = async (cat, name) => {
    if (window.confirm(`🚨 Delete "${name}" from your cloud menu?`)) {
      await deleteItem(cat, name);
    }
  };

  const getCategoryEmoji = (cat) => {
    const f = cat.toLowerCase();
    if (f.includes("pizza")) return "🍕";
    if (f.includes("burger")) return "🍔";
    if (f.includes("pasta")) return "🍝";
    if (f.includes("side")) return "🍟";
    if (f.includes("beverage")) return "🥤";
    return "✨";
  };

  const panelStyle = { backgroundColor: theme.panelBg, borderColor: theme.panelBorder, color: theme.textMain, width: '100%', maxWidth: '1100px' };
  const inputStyle = { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.textMain };

  if (loading) return <div style={{ ...styles.managerCard, ...panelStyle, textAlign: 'center' }}>⏳ Connecting cloud databases...</div>;

  return (
    <div style={{ ...styles.managerCard, ...panelStyle }}>
      <div style={styles.sectionSplit}>
        <div style={{ flex: 1, minWidth: isMobile ? '100%' : '380px' }}>
          <h2 style={styles.title}>⚙️ Add New Dish</h2>
          <p style={{ ...styles.subtitle, color: theme.textMuted }}>Insert fresh items cleanly straight into Excel database arrays.</p>
          
          <form onSubmit={handleSubmitMenuForm} style={styles.formElement}>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...styles.formInput, ...inputStyle }}>
              {liveCategories.map(c => <option key={c} value={c}>{c} {getCategoryEmoji(c)}</option>)}
              <option value="Custom">[ + Create Brand New Category ]</option>
            </select>
            {category === "Custom" && <input type="text" placeholder="Enter Custom Category Name" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} style={{ ...styles.formInput, ...inputStyle }} />}
            
            <input type="text" placeholder="Dish Name" value={itemName} onChange={(e) => setItemName(e.target.value)} style={{ ...styles.formInput, ...inputStyle }} />
            <textarea rows="2" placeholder="Description details..." value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...styles.formTextArea, ...inputStyle }} />
            
            {variants.map((v, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '6px' }}>
                <input type="text" placeholder="Size" value={v.size} onChange={(e) => handleVariantChange(idx, 'size', e.target.value)} style={{ ...styles.variantInput, ...inputStyle, flex: 2 }} />
                <input type="number" placeholder="Price (₹)" value={v.price} onChange={(e) => handleVariantChange(idx, 'price', e.target.value)} style={{ ...styles.variantInput, ...inputStyle, flex: 1 }} />
                {variants.length > 1 && <button type="button" onClick={() => handleRemoveVariantRow(idx)} style={styles.removeRowBtn}>✕</button>}
              </div>
            ))}
            <button type="button" onClick={handleAddVariantRow} style={{ ...styles.addVariantBtn, color: theme.cardActiveBorder }}>+ Add Extra Row</button>
            <button type="submit" disabled={isSubmitting} style={styles.saveItemBtn}>{isSubmitting ? "Saving..." : "💾 Save New Item"}</button>
          </form>
        </div>

        <div style={{ flex: 1.8, minWidth: isMobile ? '100%' : '500px', borderLeft: isMobile ? 'none' : `1px solid ${theme.panelBorder}`, paddingLeft: isMobile ? '0' : '24px' }}>
          <h2 style={styles.title}>📋 Live Menu Grid Editor</h2>
          <p style={{ ...styles.subtitle, color: theme.textMuted }}>Directly adjust price boxes or delete entire listings from your spreadsheet cells.</p>
          <div style={{ overflowX: 'auto', maxHeight: '520px', borderRadius: '8px', border: `1px solid ${theme.panelBorder}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: theme.inputBg, color: theme.textMain }}><th style={styles.th}>Category</th><th style={styles.th}>Item Name</th><th style={styles.th}>Pricing Matrix</th><th style={styles.th}>Actions</th></tr>
              </thead>
              <tbody>
                {liveCategories.map(cat => Object.keys(menu[cat] || {}).map(name => {
                  const prod = menu[cat][name];
                  const isEditing = editingKey === `${cat}-${name}`;
                  return (
                    <tr key={`${cat}-${name}`} style={{ borderBottom: `1px solid ${theme.panelBorder}` }}>
                      <td style={styles.td}><strong>{cat}</strong></td>
                      <td style={styles.td}>{name}</td>
                      <td style={styles.td}>
                        {Object.keys(prod.sizes || {}).map(s => (
                          <div key={s} style={{ margin: '4px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '11px', color: theme.textMuted }}>{s}:</span>
                            {isEditing ? <input type="number" value={editPriceState[s] ?? ""} onChange={(e) => setEditPriceState({ ...editPriceState, [s]: parseFloat(e.target.value) || 0 })} style={{ width: '65px', padding: '4px' }} /> : <strong>₹{prod.sizes[s]}</strong>}
                          </div>
                        ))}
                      </td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {isEditing ? <button onClick={() => saveInlineEdit(cat, name, prod.description)} style={{ ...styles.actionMiniBtn, backgroundColor: '#4caf50' }}>Save</button> : <button onClick={() => startInlineEdit(cat, name, prod.sizes)} style={{ ...styles.actionMiniBtn, backgroundColor: '#2196f3' }}>Edit</button>}
                          <button onClick={() => handleDeleteClick(cat, name)} style={{ ...styles.actionMiniBtn, backgroundColor: '#e53935' }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  managerCard: { padding: '24px', borderRadius: '14px', border: '1px solid', boxSizing: 'border-box' },
  sectionSplit: { display: 'flex', flexWrap: 'wrap', gap: '30px' },
  title: { fontSize: '18px', margin: 0, fontWeight: '600' },
  subtitle: { fontSize: '12px', margin: '4px 0 16px 0' },
  formElement: { display: 'flex', flexDirection: 'column', gap: '12px' },
  formInput: { width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid', borderRadius: '8px', fontSize: '13px', outline: 'none' },
  formTextArea: { width: '100%', padding: '10px', boxSizing: 'border-box', border: '1px solid', borderRadius: '8px', fontSize: '13px', fontFamily: 'inherit', resize: 'none', outline: 'none' },
  variantInput: { padding: '8px', boxSizing: 'border-box', border: '1px solid', borderRadius: '6px', fontSize: '13px' },
  removeRowBtn: { background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontSize: '14px' },
  addVariantBtn: { background: 'none', border: 'none', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', alignSelf: 'flex-start' },
  saveItemBtn: { backgroundColor: '#4caf50', color: '#ffffff', padding: '12px', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', marginTop: '6px' },
th: { padding: '10px', fontSize: '12px', fontWeight: 'bold' },td: { padding: '10px', verticalAlign: 'top', lineHeight: '1.4' },actionMiniBtn: { color: '#ffffff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }};