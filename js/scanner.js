export function capabilities() {
  const bluetooth=navigator.bluetooth;
  return {secureContext:window.isSecureContext,webBluetooth:!!bluetooth,requestLEScan:typeof bluetooth?.requestLEScan==='function',requestDevice:typeof bluetooth?.requestDevice==='function',watchAdvertisements:typeof BluetoothDevice!=='undefined'&&typeof BluetoothDevice.prototype.watchAdvertisements==='function'};
}
export class Scanner {
  constructor(onAdvertisement){this.listener=onAdvertisement;}
  async start(){
    if(!capabilities().requestLEScan)throw Error('requestLEScan is not exposed in this browser');
    navigator.bluetooth.addEventListener('advertisementreceived',this.listener);
    try{this.scan=await navigator.bluetooth.requestLEScan({acceptAllAdvertisements:true,keepRepeatedDevices:true});}
    catch(error){this.stop();throw error;}
  }
  stop(){this.scan?.stop();this.scan=null;navigator.bluetooth?.removeEventListener('advertisementreceived',this.listener);}
}