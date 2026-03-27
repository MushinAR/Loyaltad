import { useEffect, useRef, useState } from 'react'

/**
 * QR code scanner using html5-qrcode.
 *
 * Props:
 *   onScan(data)  — called with decoded string when QR is read
 *   onError(err)  — called on scanning error (optional)
 *   isActive      — boolean; starts/stops the camera
 */
export default function QRScanner({ onScan, onError, isActive }) {
  const containerRef = useRef(null)
  const scannerRef   = useRef(null)
  const [status,     setStatus]  = useState('idle') // idle | starting | scanning | error
  const [errorMsg,   setErrorMsg] = useState('')

  useEffect(() => {
    if (!isActive) {
      stopScanner()
      return
    }
    startScanner()
    return () => stopScanner()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive])

  async function startScanner() {
    setStatus('starting')
    setErrorMsg('')

    try {
      const { Html5Qrcode } = await import('html5-qrcode')

      if (!containerRef.current) return
      const scannerId = 'qr-scanner-region'

      const html5QrCode = new Html5Qrcode(scannerId)
      scannerRef.current = html5QrCode

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          setStatus('scanning')
          onScan && onScan(decodedText)
        },
        (errorMessage) => {
          // Per-frame errors are normal; only surface persistent ones
          if (errorMessage && !errorMessage.includes('No barcode')) {
            console.warn('[QRScanner]', errorMessage)
          }
        }
      )
      setStatus('scanning')
    } catch (err) {
      console.error('[QRScanner] start error:', err)
      const msg = err.message || 'No se pudo iniciar la cámara'
      setErrorMsg(msg)
      setStatus('error')
      onError && onError(err)
    }
  }

  async function stopScanner() {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
        scannerRef.current.clear()
      } catch (_) {
        // ignore stop errors
      }
      scannerRef.current = null
    }
    setStatus('idle')
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Camera viewport — html5-qrcode renders into this div */}
      <div
        id="qr-scanner-region"
        ref={containerRef}
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-black border border-white/10"
        style={{ minHeight: '280px' }}
      />

      {/* Status messages */}
      {status === 'starting' && (
        <p className="text-gray-400 text-sm animate-pulse">
          📱 Iniciando cámara…
        </p>
      )}
      {status === 'scanning' && (
        <p className="text-accent text-sm">
          🔍 Apuntá al código QR del negocio
        </p>
      )}
      {status === 'error' && (
        <div className="text-center">
          <p className="text-red-400 text-sm">❌ {errorMsg}</p>
          <button
            onClick={startScanner}
            className="mt-2 text-primary text-sm underline hover:no-underline"
          >
            Reintentar
          </button>
        </div>
      )}
    </div>
  )
}
