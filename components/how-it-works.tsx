import { Github } from "lucide-react";
import { Button } from "./ui/button";

export default function HowItWorks({
  setSeenOnboarding,
}: {
  setSeenOnboarding: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="flex w-[400px] flex-col items-center justify-center gap-3 rounded-2xl bg-white p-8 shadow-lg">
      <h1>Hey There 👋!</h1>
      <h2 className="text-center text-sm">
        Create a beautiful marriage biodata in minutes.<br></br> Just follow these simple steps:
      </h2>
      <ul className="flex flex-col gap-2 text-sm">
        <li>1. 📝 Fill in Your Details</li>
        <li>2. 📄 Generate Your PDF</li>
        <li>3. 💾 Download or Print</li>
      </ul>
      <p className="text-sm">Thats it. Cheers !!</p>
      <Button
        className="cursor-pointer bg-yellow-500 text-sm hover:bg-yellow-600"
        onClick={() => {
          setSeenOnboarding(true);
          localStorage.setItem("seenHowItWorks", "true");
        }}
      >
        Lets Go
      </Button>
      <a
        className="flex items-center justify-center gap-2"
        href="https://github.com/abhix4/biodata"
      >
        <p className="text-xs">If you liked the work please give a star on </p>
        <Github size={12} />
      </a>
    </div>
  );
}
