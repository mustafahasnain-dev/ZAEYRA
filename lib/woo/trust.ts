import "server-only";
import tls from "node:tls";
import { Agent, setGlobalDispatcher } from "undici";
import cert from "./dash-cert.json";

/**
 * dash.zaeyra.com has a self-signed certificate. Trust that one certificate in addition to the usual
 * authorities. Verification stays on, so the connection can't be impersonated.
 * Once the host has a normal certificate this file and dash-cert.json can be deleted.
 */
setGlobalDispatcher(new Agent({ connect: { ca: [...tls.rootCertificates, cert.pem] } }));
