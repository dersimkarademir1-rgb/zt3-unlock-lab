export function getBluetoothSupport(
  browserNavigator = globalThis.navigator,
  secureContext = globalThis.isSecureContext,
) {
  if (!secureContext) {
    return {
      supported: false,
      message: "Bluetooth benötigt eine sichere HTTPS-Seite. Öffne AERONIX über GitHub Pages.",
    };
  }
  if (!browserNavigator?.bluetooth?.requestDevice) {
    return {
      supported: false,
      message: "Web Bluetooth ist in diesem Browser nicht verfügbar. Auf iPhones bietet Safari diese API derzeit nicht; nutze einen kompatiblen Browser mit Web-Bluetooth-Unterstützung.",
    };
  }
  return { supported: true, message: "" };
}

export async function connectToScooter(bluetooth = globalThis.navigator?.bluetooth) {
  if (!bluetooth?.requestDevice) {
    throw new Error("Web Bluetooth ist in diesem Browser nicht verfügbar.");
  }
  // The user explicitly chooses the nearby device. No service is assumed,
  // and no characteristic is read or written in this connection-only build.
  const device = await bluetooth.requestDevice({ acceptAllDevices: true });
  if (!device?.gatt) {
    throw new Error("Das ausgewählte Gerät stellt keine Bluetooth-GATT-Verbindung bereit.");
  }
  await device.gatt.connect();
  return device;
}

export function getBluetoothErrorMessage(error) {
  switch (error?.name) {
    case "NotFoundError": return "Kein Bluetooth-Gerät ausgewählt. Es wurde keine Verbindung hergestellt.";
    case "SecurityError": return "Bluetooth-Zugriff blockiert. Prüfe Browser-Berechtigungen und HTTPS.";
    case "NetworkError": return "Das Gerät konnte nicht erreicht werden. Halte es in der Nähe und versuche es erneut.";
    case "NotSupportedError": return "Dieser Browser unterstützt die angeforderte Bluetooth-Verbindung nicht.";
    case "InvalidStateError": return "Bluetooth ist gerade nicht bereit. Prüfe, ob Bluetooth aktiviert ist.";
    default: return error?.message || "Bluetooth-Verbindung fehlgeschlagen.";
  }
}
