import { House } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";

export default function NotFound() {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center px-6 py-12 text-center">
      <Illustration name="mascot-study" className="w-32" sizes="128px" />
      <h1 className="mt-4 text-3xl font-black text-navy-800">Бет табылмады</h1>
      <p className="mt-2 text-ink-soft">Сұраған бетіңіз жоқ немесе жылжытылған.</p>
      <ButtonLink href="/" className="mt-6" icon={<House className="size-4" />}>
        Басты бетке
      </ButtonLink>
    </div>
  );
}
