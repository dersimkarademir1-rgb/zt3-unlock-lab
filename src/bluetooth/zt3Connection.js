export function getBluetoothSupport() {
  if (!globalThis.isSecureContext) {
    return {
      supported: false,
      message: "Bluetooth requires HTTPS."
    };
  }

  if (!navigator.bluetooth?.requestDevice) {
    return {
      supported: false,
      message: "Web Bluetooth is unavailable."
    };
  }

  return { supported: true, message: "" };
}

export async function connectToZt3Candidate() {
  if (!navigator.bluetooth?.requestDevice) {
    throw new Error("Web Bluetooth unavailable.");
  }

  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ["device_information"]
  });

  if (!device?.gatt) {
    throw new Error("GATT not supported.");
  }

  const server = await device.gatt.connect();

  let serialNumber = "";

  try {
    const service =
      await server.getPrimaryService("device_information");

    const characteristic =
      await service.getCharacteristic("serial_number_string");

    const value = await characteristic.readValue();

    serialNumber = new TextDecoder()
      .decode(value)
      .replace(/\0/g, "")
      .trim();

  } catch {
    // Seriennummer ist optional.
  }

  return {
    device,
    server,
    serialNumber
  };
}

export function getBluetoothErrorMessage(error) {
  switch (error?.name) {
    case "NotFoundError":
      return "No device selected.";

    case "SecurityError":
      return "Bluetooth permission denied.";

    case "NetworkError":
      return "Connection failed. Wake up your scooter.";

    case "NotSupportedError":
      return "Bluetooth is not supported.";

    default:
      return error?.message ||
        "Bluetooth connection failed.";
  }
}
