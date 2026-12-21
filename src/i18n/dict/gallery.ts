// Textes de l'espace client (accès par code, galerie privée, téléchargements).
// `{n}`, `{total}`, `{code}` et `{p}` sont remplacés à l'affichage.

import type { Lang } from "../config.ts";

export type GalleryViewerText = {
  loading: string;
  expired: string;
  unavailable: string;
  connection: string;
  empty: string;
  photo: string;
  photos: string;
  downloadAll: string;
  preparing: string;
  bigSplit: string;
  part: string;
  bigOneByOne: string;
  retry: string;
  enterCode: string;
  downloading: string;
  downloaded: string;
  downloadFailed: string;
  zipDone: string;
  zipFailed: string;
  enlarge: string;
  photoAlt: string;
  downloadN: string;
  position: string;
  download: string;
  close: string;
  prev: string;
  next: string;
  units: [string, string, string, string, string];
  decimal: string;
};

export type GalleryAccessFormText = {
  label: string;
  placeholder: string;
  submit: string;
  submitting: string;
  hint: string;
  failed: string;
  network: string;
};

export type GalleryDict = {
  access: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    intro: string;
    portfolio: string;
    help: string;
    step: string;
    form: GalleryAccessFormText;
  };
  page: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    ready: string;
    direct: string;
    otherCode: string;
    help: string;
    unauthorized: { eyebrow: string; title: string; body: string; cta: string };
    invalid: { eyebrow: string; title: string; body: string; cta: string };
  };
  viewer: GalleryViewerText;
  api: {
    tooMany: string;
    badRequest: string;
    enterCode: string;
    invalid: string;
  };
};

export const gallery: Record<Lang, GalleryDict> = {
  fr: {
    access: {
      metaTitle: "Accès galerie photo",
      metaDescription: "Accédez à votre galerie privée grâce au code fourni après la livraison.",
      eyebrow: "Espace client · Galerie privée",
      title: "Vos images, votre histoire.",
      intro:
        "Entrez le code reçu pour retrouver votre galerie privée et télécharger vos photos en qualité maximale.",
      portfolio: "Voir le portfolio",
      help: "Besoin d'aide ?",
      step: "01 / Accéder à ma galerie",
      form: {
        label: "Code d'accès",
        placeholder: "Ex : RAE-17",
        submit: "Ouvrir la galerie",
        submitting: "Ouverture…",
        hint: "Le code vous est fourni après la livraison de votre galerie.",
        failed: "Impossible d'accéder à la galerie pour le moment.",
        network: "Erreur réseau. Réessayez dans quelques secondes.",
      },
    },
    page: {
      metaTitle: "Galerie privée",
      metaDescription: "Accès à votre galerie photo privée.",
      eyebrow: "Galerie privée",
      title: "Galerie {code}",
      ready: "Vos photos, prêtes à prévisualiser et à télécharger.",
      direct: "Accès direct à la galerie correspondant au code fourni.",
      otherCode: "Entrer un autre code",
      help: "Besoin d'aide",
      unauthorized: {
        eyebrow: "Accès requis",
        title: "Session expirée ou invalide",
        body: "Pour ouvrir une galerie privée, saisissez à nouveau votre code d'accès.",
        cta: "Entrer mon code",
      },
      invalid: {
        eyebrow: "Code invalide",
        title: "Galerie introuvable",
        body: "Le code saisi ne correspond à aucune galerie. Vérifiez le code reçu ou écrivez-moi si besoin.",
        cta: "Réessayer",
      },
    },
    viewer: {
      loading: "Chargement des photos",
      expired: "Votre session a expiré.",
      unavailable: "La galerie est momentanément indisponible.",
      connection: "Connexion impossible. Vérifiez votre réseau.",
      empty: "Aucune photo pour le moment. Elles apparaîtront ici dès leur mise en ligne.",
      photo: "photo",
      photos: "photos",
      downloadAll: "Tout télécharger",
      preparing: "Préparation… {p}%",
      bigSplit:
        "Galerie volumineuse : elle est découpée en {n} archives pour un téléchargement fiable, même sur téléphone.",
      part: "Partie {n}",
      bigOneByOne:
        "Galerie volumineuse : téléchargez les photos une à une avec le bouton sur chaque image.",
      retry: "Réessayer",
      enterCode: "Saisir mon code",
      downloading: "Téléchargement en cours…",
      downloaded: "Photo téléchargée.",
      downloadFailed: "Le téléchargement a échoué. Vérifiez votre connexion puis réessayez.",
      zipDone: "Archive téléchargée.",
      zipFailed: "L'archive n'a pas pu être créée. Téléchargez les photos une à une.",
      enlarge: "Agrandir la photo {n}",
      photoAlt: "Photo {n}",
      downloadN: "Télécharger la photo {n}",
      position: "Photo {n} sur {total}",
      download: "Télécharger la photo",
      close: "Fermer",
      prev: "Photo précédente",
      next: "Photo suivante",
      units: ["o", "Ko", "Mo", "Go", "To"],
      decimal: ",",
    },
    api: {
      tooMany: "Trop de tentatives. Réessayez dans 15 minutes ou contactez-moi.",
      badRequest: "Requête invalide.",
      enterCode: "Saisissez votre code d'accès.",
      invalid: "Code invalide ou galerie introuvable. Vérifiez le code reçu.",
    },
  },
  en: {
    access: {
      metaTitle: "Client gallery access",
      metaDescription: "Open your private gallery with the code you received at delivery.",
      eyebrow: "Client area · Private gallery",
      title: "Your images, your story.",
      intro:
        "Enter the code you received to open your private gallery and download your photos in full quality.",
      portfolio: "See the portfolio",
      help: "Need help?",
      step: "01 / Open my gallery",
      form: {
        label: "Access code",
        placeholder: "E.g. RAE-17",
        submit: "Open the gallery",
        submitting: "Opening…",
        hint: "You receive the code once your gallery is delivered.",
        failed: "The gallery cannot be opened right now.",
        network: "Network error. Please try again in a few seconds.",
      },
    },
    page: {
      metaTitle: "Private gallery",
      metaDescription: "Access to your private photo gallery.",
      eyebrow: "Private gallery",
      title: "Gallery {code}",
      ready: "Your photos, ready to preview and download.",
      direct: "Direct access to the gallery matching your code.",
      otherCode: "Enter another code",
      help: "Need help",
      unauthorized: {
        eyebrow: "Access required",
        title: "Session expired or invalid",
        body: "To open a private gallery, please enter your access code again.",
        cta: "Enter my code",
      },
      invalid: {
        eyebrow: "Invalid code",
        title: "Gallery not found",
        body: "This code does not match any gallery. Check the code you received or write to me if needed.",
        cta: "Try again",
      },
    },
    viewer: {
      loading: "Loading photos",
      expired: "Your session has expired.",
      unavailable: "The gallery is temporarily unavailable.",
      connection: "Cannot connect. Please check your network.",
      empty: "No photos yet. They will appear here as soon as they are online.",
      photo: "photo",
      photos: "photos",
      downloadAll: "Download all",
      preparing: "Preparing… {p}%",
      bigSplit:
        "Large gallery: it is split into {n} archives for a reliable download, even on a phone.",
      part: "Part {n}",
      bigOneByOne: "Large gallery: download the photos one by one with the button on each image.",
      retry: "Try again",
      enterCode: "Enter my code",
      downloading: "Downloading…",
      downloaded: "Photo downloaded.",
      downloadFailed: "The download failed. Check your connection and try again.",
      zipDone: "Archive downloaded.",
      zipFailed: "The archive could not be created. Download the photos one by one.",
      enlarge: "Enlarge photo {n}",
      photoAlt: "Photo {n}",
      downloadN: "Download photo {n}",
      position: "Photo {n} of {total}",
      download: "Download the photo",
      close: "Close",
      prev: "Previous photo",
      next: "Next photo",
      units: ["B", "KB", "MB", "GB", "TB"],
      decimal: ".",
    },
    api: {
      tooMany: "Too many attempts. Please try again in 15 minutes or contact me.",
      badRequest: "Invalid request.",
      enterCode: "Please enter your access code.",
      invalid: "Invalid code or gallery not found. Please check the code you received.",
    },
  },
};
