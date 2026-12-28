import './FaqList.css'
export function FaqList({ questions }: { questions: string[][] }) {
  return questions.map(([question, answer]) => (
    <details key={question}>
      <summary>{question}</summary>
      <p>{answer}</p>
    </details>
  ))
}
