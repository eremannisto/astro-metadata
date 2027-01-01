# Design

## Context

The official sources of the tag names:

- Google: `<meta name="google-site-verification" content="..." />` in the `<head>` of the home page. More than one owner can verify the same property. Search Console checks the tag again later, so the tag must stay. https://support.google.com/webmasters/answer/9008080
- Bing: the help page tells to paste the `<meta />` tag at the end of the `<head>` of the default page, and "To stay verified, don't remove the meta tag even after verification succeeds". The Bing Webmaster Tools app sets `siteUrlVerificationHTMLMetaTagName="msvalidate.01"`. https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
- Yandex: `<meta name='yandex-verification' content='...' />` in the `head` element of the home page. https://yandex.com/support/webmaster/service/rights.html
- Pinterest: the tag goes in the `<head>` of the home page. The Pinterest help page does not give the name of the tag, so the package has no `pinterest` key. https://help.pinterest.com/en/business/article/claim-your-website. Only third-party pages, for example the Wix support page, give the name `p:domain_verify`. https://support.wix.com/en/article/verifying-your-domain-with-pinterest

## Goals / Non-Goals

**Goals:**

- A small option for the two large search engines and Yandex, with a way to add other tags.

**Non-Goals:**

- Keys for other tools, for example `yahoo` of Next.js or `pinterest`. I did not find an official page with their tag names. `other` covers them.
- Verification with a file or a DNS record.

## Decisions

- The option is in the integration, not a prop. The codes belong to the site and not to a page, the same as `twitter.site`. A prop would make each layout give the codes to each page.
- Each page gets the tags, not only the home page. The tools check the home page of the property, and the home page of a property can be `/`, `/docs/` or `/fi/`. The package does not know which page this is. Next.js also renders the tags in the root layout. The tags are small.
- One code or a list: Google lets more than one owner verify with the same method, and each owner has a code.
- `other` is an object from the meta tag name to the code. It covers Pinterest (`p:domain_verify`), Facebook and other tools without new keys.
- A start-up error for an unknown key, for example `yahoo`, because the package can not know its tag name. A start-up error for an empty code, because the tool can not verify an empty tag.
- `Verification.tags()` in `src/lib/verification.ts` returns the tags. The component only renders them.

## Risks / Trade-offs

- The codes are public in the HTML. This is how the tools work: the codes are not secret.
