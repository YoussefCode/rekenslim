import { useParams } from "react-router-dom";
import HtmlTest from "@/components/HtmlTest";

export default function Quiz() {
  const { level } = useParams<{ level: string }>();
  return <HtmlTest key={level} kind={level === "2f" || level === "f2" ? "2f" : "1f"} />;
}
