import { BrandSignature } from "./brand-signature";

type Profile = { name: string; bio: string };

export function ProfilePreview({ profile, caption }: { profile: Profile; caption: string }) {
  return (
    <figure className="profile-preview">
      <div className="phone-frame">
        <BrandSignature />
        <article>
          <p className="preview-name">{profile.name}</p>
          {profile.bio.split("\n\n").map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </article>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
