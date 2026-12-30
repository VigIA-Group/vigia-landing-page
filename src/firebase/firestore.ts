// Se importa de forma diferida al enviar el formulario: Firestore es el módulo
// más pesado del sitio y nadie lo necesita para leer la página.
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";
import { app } from "./app";

export function saveContact(contact: Record<string, string>) {
  return addDoc(collection(getFirestore(app), "contacts"), {
    ...contact,
    createdAt: serverTimestamp(),
  });
}
