const ZT3_NAME_FILTERS = [
  { namePrefix: "Ninebot ZT3" },
  { namePrefix: "ZT3" },
];

export function getBluetoothSupport(
  browserNavigator = globalThis.navigator,
  secureContext = globalThis.isSecureContext,
) {
  if (!secureContext) {
    return {
      supported: false,
      message: "Bluetooth requires a secure HTTPS page. Open this site on its GitHub Pages URL.",
    };
  }

  if (!browserNavigator?.bluetooth?.requestDevice) {
    return {
      supported: false,
      message:
        "Web Bluetooth is unavailable in this browser. On iPhone, use a Bluefy version that exposes Web Bluetooth; Safari does not provide this API.",
    };
  }

  return { supported: true, message: "" };
}

export async function connectToZt3Candidate(bluetooth = globalThis.navigator?.bluetooth) {
  if (!bluetooth?.requestDevice) {
    throw new Error("Web Bluetooth is unavailable in this browser.");
  }

  const device = await bluetooth.requestDevice({
    filters: ZT3_NAME_FILTERS,
  });

  if (!device.gatt) {
    throw new Error("The selected device does not expose a Bluetooth GATT connection.");
  }

  await device.gatt.connect();
  return device;
}

export function getBluetoothErrorMessage(error) {
  switch (error?.name) {
    case "NotFoundError":
      return "No device was selected. No connection was made.";
    case "SecurityError":
      return "Bluetooth access was blocked. Check browser permissions and use the site over HTTPS.";
    case "NetworkError":
      return "The device could not be reached. Make sure it is nearby and try again.";
    case "NotSupportedError":
      return "This browser does not support the requested Bluetooth connection.";
    case "InvalidStateError":
      return "Bluetooth is not ready. Check that it is enabled on your device.";
    default:
      return error?.message || "Bluetooth connection failed. No scooter data was read.";
  }
}
