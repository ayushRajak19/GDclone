export function PdfIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 2h10l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#ea4335" />
      <path d="M15 2v4a1 1 0 0 0 1 1h4Z" fill="#f6a7a0" />
      <text
        x="11.5"
        y="16.8"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Arial, sans-serif"
        fontSize="6.6"
        fontWeight="700"
        letterSpacing="-.25"
      >
        PDF
      </text>
    </svg>
  )
}
