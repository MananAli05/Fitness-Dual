import useOnline from '../../hooks/useOnline.js'

export default function OfflineNotice() {
  const online = useOnline()
  if (online) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-6 backdrop-blur-sm">
      <div role="alert" className="w-full max-w-sm rounded-3xl bg-charcoal p-6 text-center">
        <p className="text-lg font-semibold text-danger">No internet connection</p>
        <p className="mt-2 text-sm text-soft">
          PHAZE needs the internet to load and save your data. Check your Wi-Fi or mobile data. This message will close
          by itself when you are back online.
        </p>
      </div>
    </div>
  )
}
