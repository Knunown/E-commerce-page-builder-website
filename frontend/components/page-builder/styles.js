
export const btnStyle = { 
  padding: "10px 14px", 
  cursor: "pointer", 
  background: "var(--glass-bg)", 
  border: "1px solid var(--glass-border)", 
  borderRadius: 12, 
  fontSize: 13, 
  fontWeight: 500, 
  transition: "all 0.2s", 
  color: "var(--text-secondary)", 
  backdropFilter: "blur(10px)" 
};

export const saveBtnStyle = { 
  background: "linear-gradient(135deg, var(--emerald), var(--gold))", 
  color: "#fff", 
  border: "none", 
  borderRadius: 12, 
  cursor: "pointer", 
  fontWeight: 600, 
  fontSize: 16, 
  boxShadow: "0 8px 32px rgba(5, 150, 105, 0.2)" 
};

export const labelStyle = { 
  display: "block", 
  marginBottom: 8, 
  fontWeight: 600, 
  fontSize: 13, 
  color: "var(--text-muted)", 
  textTransform: "uppercase", 
  letterSpacing: "0.5px" 
};

export const sectionTitleStyle = { 
  fontWeight: 600, 
  marginBottom: 16, 
  fontSize: 15, 
  color: "var(--text-primary)", 
  textTransform: "uppercase", 
  letterSpacing: "1px" 
};

export const blockHeaderStyle = { 
  display: "flex", 
  justifyContent: "space-between", 
  alignItems: "center", 
  marginBottom: 15 
};

export const dragHandleStyle = { 
  cursor: "grab", 
  color: "var(--text-muted)", 
  padding: "6px 10px", 
  background: "var(--glass-bg)", 
  borderRadius: 8, 
  fontSize: 14, 
  border: "1px solid var(--glass-border)" 
};

export const blockTypeStyle = { 
  fontWeight: 700, 
  textTransform: "uppercase", 
  fontSize: 11, 
  color: "var(--emerald-light)", 
  letterSpacing: "0.5px" 
};

export const removeBtnStyle = { 
  background: "rgba(239, 68, 68, 0.1)", 
  border: "1px solid rgba(239, 68, 68, 0.2)", 
  color: "var(--danger)", 
  cursor: "pointer", 
  fontSize: 14, 
  width: 32, 
  height: 32, 
  borderRadius: 8, 
  display: "flex", 
  alignItems: "center", 
  justifyContent: "center", 
  transition: "all 0.2s" 
};

export const styleLabel = { 
  fontSize: 10, 
  color: "var(--text-muted)", 
  textTransform: "uppercase", 
  display: "block", 
  marginBottom: 6, 
  fontWeight: 600 
};

export const editBtnStyle = { 
  background: "var(--glass-bg)", 
  border: "1px solid var(--glass-border)", 
  color: "var(--text-primary)", 
  cursor: "pointer", 
  fontSize: 14, 
  width: 32, 
  height: 32, 
  borderRadius: 8, 
  display: "flex", 
  alignItems: "center", 
  justifyContent: "center", 
  transition: "all 0.2s" 
};

export const modalOverlayStyle = { 
  position: "fixed", 
  top: 0, 
  left: 0, 
  right: 0, 
  bottom: 0, 
  background: "rgba(0,0,0,0.7)", 
  display: "flex", 
  justifyContent: "center", 
  alignItems: "center", 
  zIndex: 1000 
};

export const modalContentStyle = { 
  background: "var(--bg-dark)", 
  padding: 32, 
  borderRadius: 24, 
  width: "900px", 
  maxWidth: "95vw", 
  boxShadow: "0 20px 60px rgba(0,0,0,0.5)", 
  border: "1px solid var(--glass-border)", 
  position: "relative" 
};
