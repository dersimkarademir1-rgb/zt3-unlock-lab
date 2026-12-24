
export function getBluetoothSupport() {
  if (!globalThis.isSecureContext) {
    return { supported: false, message: "Bluetooth requires HTTPS." };
  }

  if (!navigator.bluetooth?.requestDevice) {
    return {
      supported: false,
      message: "Web Bluetooth is unavailable. Open AERONIX in Bluefy."
    };
  }

  return { supported: true, message: "" };
}

export async function connectToZt3Candidate() {
  if (!navigator.bluetooth?.requestDevice) {
    throw new Error("Web Bluetooth is unavailable.");
  }

  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ["device_information"]
  });

  if (!device.gatt) {
    throw new Error("Device does not support GATT.");
  }

  const server = await device.gatt.connect();

  let serialNumber = "";

  try {
    const service = await server.getPrimaryService("device_information");
    const characteristic = await service.getCharacteristic(
      "serial_number_string"
    );
    const value = await characteristic.readValue();

    serialNumber = new TextDecoder()
      .decode(value)
      .replace(/\0/g, "")
      .trim();
  } catch {
    serialNumber = "";
  }

  if (serialNumber.startsWith("1C")) {
    return { device, server, serialNumber, model: "G3 Max" };
  }

  if (serialNumber.startsWith("1K")) {
    return { device, server, serialNumber, model: "ZT3" };
  }

  await device.gatt.disconnect();
  throw new Error("Dieses Gerät ist kein unterstützter G3 Max oder ZT3.");
}

export function getBluetoothErrorMessage(error) {
  switch (error?.name) {
    case "NotFoundError":
      return "No scooter selected.";
    case "SecurityError":
      return "Bluetooth permission denied.";
    case "NetworkError":
      return "Connection failed. Try again.";
    case "NotSupportedError":
      return "Bluetooth is not supported.";
    default:
      return error?.message || "Bluetooth connection failed.";
  }
}
