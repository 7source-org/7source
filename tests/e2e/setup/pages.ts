import pt from "../../../messages/pt-BR.json";
import en from "../../../messages/en.json";
import es from "../../../messages/es-419.json";

/** Language code in search metadata, `lang` of the document and texts, in the order of each route's addresses. */
export const languages = [
    ["pt-BR", "pt-BR", pt],
    ["en", "en", en],
    ["es", "es-419", es],
] as const;

/** Message namespace, address in each language and structured data types of every published page. */
export const routes = [
    ["Home", ["/pt", "/en", "/es"], ["Organization", "WebSite"]],
    ["About", ["/pt/sobre", "/en/about", "/es/acerca-de"], ["AboutPage"]],
    ["Privacy", ["/pt/privacidade", "/en/privacy", "/es/privacidad"], ["WebPage"]],
] as const;
