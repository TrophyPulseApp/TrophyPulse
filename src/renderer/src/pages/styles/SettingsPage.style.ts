const settingsPageStyles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
    maxWidth: 820,
    margin: '0 auto',
    padding: '28px 32px'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  title: {
    fontSize: 26,
    fontWeight: 600,
    color: '#f4f4f5',
    letterSpacing: '-0.02em'
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(228, 228, 231, 0.55)',
    marginTop: 2
  },
  savedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 99,
    background: 'rgba(74, 222, 128, 0.14)',
    color: '#4ade80',
    fontSize: 12,
    fontWeight: 500
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    padding: '20px 22px',
    borderRadius: 14,
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.07)'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 10
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: '#f4f4f5'
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16
  },
  actionsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap'
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6
  },
  urlRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8
  },
  linkedBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    flexWrap: 'wrap'
  },
  linkedInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4
  },
  linkedStatus: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 13.5,
    fontWeight: 600,
    color: '#4ade80'
  },
  input: {
    flex: 1,
    padding: '9px 12px',
    borderRadius: 10,
    border: '1px solid rgba(255, 255, 255, 0.12)',
    background: '#1c1d23',
    color: '#f4f4f5',
    fontSize: 13,
    outline: 'none'
  },
  label: {
    fontSize: 14,
    fontWeight: 500,
    color: '#f4f4f5'
  },
  hint: {
    fontSize: 12,
    color: 'rgba(228, 228, 231, 0.5)'
  },
  infoInline: {
    color: '#f4f4f5',
    fontWeight: 500
  },
  codeInline: {
    fontSize: 12,
    color: 'rgba(228, 228, 231, 0.8)'
  },
  checkbox: {
    width: 18,
    height: 18,
    cursor: 'pointer'
  },
  primaryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    padding: '9px 14px',
    borderRadius: 10,
    border: '1px solid rgba(88, 101, 242, 0.5)',
    background: '#5865F2',
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    flexShrink: 0
  },
  secondaryButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    padding: '8px 14px',
    borderRadius: 10,
    border: '1px solid rgba(255, 255, 255, 0.12)',
    background: 'rgba(255, 255, 255, 0.07)',
    color: '#f4f4f5',
    fontSize: 13,
    cursor: 'pointer',
    flexShrink: 0
  },
  dangerButton: {
    borderColor: 'rgba(248, 113, 113, 0.3)',
    background: 'rgba(248, 113, 113, 0.1)',
    color: '#f87171'
  },
  testButton: {
    borderColor: 'rgba(22, 211, 255, 0.8)',
    background: 'rgba(22, 211, 255, 0.3)',
    color: '#16d3ff'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 14
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 500,
    color: '#f4f4f5',
    marginTop: 2
  },
  code: {
    display: 'inline-block',
    marginTop: 4,
    fontSize: 12,
    wordBreak: 'break-all'
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 12,
    color: 'rgba(228, 228, 231, 0.45)',
    marginTop: 4
  }
}

export default settingsPageStyles
