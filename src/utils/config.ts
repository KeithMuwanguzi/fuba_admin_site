import { PinataSDK } from "pinata"

// Create Pinata SDK instance with environment variables
export const pinata = new PinataSDK({
  pinataJwt: process.env.NEXT_PUBLIC_PINATA_JWT || '',
  pinataGateway: process.env.NEXT_PUBLIC_GATEWAY_URL || ''
})
