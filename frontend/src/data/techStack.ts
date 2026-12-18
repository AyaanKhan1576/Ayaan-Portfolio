/**
 * Module: techStack.ts
 * Description: Logos for the tools named in projects.ts, shown as rolling strips on the
 * projects page. Each entry lists the `technologies` spellings it stands for, so usage is
 * counted from the projects themselves (see lib/techStack.ts).
 *
 * Logos are Devicon's full-colour marks, except Hugging Face and Gradio (Simple Icons),
 * stored under /assets/tech. Tools without a public logo (FAISS, MediaPipe, OpenMP) are
 * left out.
 */

export type TechLogo = {
  name: string;
  logo: string;
  /** Spellings in projects.ts `technologies` that count as this tool. */
  aliases: string[];
  /** Logos drawn in near-black, lightened on the dark band while keeping their accents. */
  darkInk?: boolean;
};

const logo = (file: string) => `/assets/tech/${file}.svg`;

export const techLogos: TechLogo[] = [
  { name: "Python", logo: logo("python"), aliases: ["Python"] },
  { name: "PyTorch", logo: logo("pytorch"), aliases: ["PyTorch", "torchvision", "torchaudio"] },
  { name: "Hugging Face", logo: logo("huggingface"), aliases: ["HuggingFace", "HuggingFace Transformers", "HuggingFace Datasets"] },
  { name: "Docker", logo: logo("docker"), aliases: ["Docker", "Docker Compose"] },
  { name: "Pandas", logo: logo("pandas"), aliases: ["Pandas"], darkInk: true },
  { name: "scikit-learn", logo: logo("scikit-learn"), aliases: ["scikit-learn"] },
  { name: "Flask", logo: logo("flask"), aliases: ["Flask"], darkInk: true },
  { name: "MongoDB", logo: logo("mongodb"), aliases: ["MongoDB", "Mongoose"] },
  { name: "Node.js", logo: logo("nodejs"), aliases: ["Node.js"] },
  { name: "Kubernetes", logo: logo("kubernetes"), aliases: ["Kubernetes"] },
  { name: "Terraform", logo: logo("terraform"), aliases: ["Terraform"] },
  { name: "Argo CD", logo: logo("argo-cd"), aliases: ["Argo CD"] },
  { name: "AWS", logo: logo("aws"), aliases: ["AWS"], darkInk: true },
  { name: "Apache Kafka", logo: logo("kafka"), aliases: ["Kafka", "Apache Kafka", "Kafka UI"], darkInk: true },
  { name: "Apache Spark", logo: logo("spark"), aliases: ["Apache Spark", "PySpark", "Spark MLlib"] },
  { name: "PostgreSQL", logo: logo("postgresql"), aliases: ["PostgreSQL"] },
  { name: "React", logo: logo("react"), aliases: ["React"] },
  { name: "Streamlit", logo: logo("streamlit"), aliases: ["Streamlit"] },
  { name: "NumPy", logo: logo("numpy"), aliases: ["NumPy"] },
  { name: "TensorFlow", logo: logo("tensorflow"), aliases: ["TensorFlow"] },
  { name: "Keras", logo: logo("keras"), aliases: ["Keras"] },
  { name: "FastAPI", logo: logo("fastapi"), aliases: ["FastAPI"] },
  { name: "GitHub Actions", logo: logo("github-actions"), aliases: ["GitHub Actions"] },
  { name: "Ansible", logo: logo("ansible"), aliases: ["Ansible"], darkInk: true },
  { name: "Hadoop", logo: logo("hadoop"), aliases: ["Hadoop", "HDFS", "Hadoop Streaming"] },
  { name: "RabbitMQ", logo: logo("rabbitmq"), aliases: ["RabbitMQ"] },
  { name: "Express", logo: logo("express"), aliases: ["Express.js"], darkInk: true },
  { name: "Gradio", logo: logo("gradio"), aliases: ["Gradio"] },
  { name: "Unity", logo: logo("unity"), aliases: ["Unity"], darkInk: true },
  { name: "Firebase", logo: logo("firebase"), aliases: ["Firebase"] },
  { name: "C++", logo: logo("cplusplus"), aliases: ["C++", "C++17"] },
  { name: "Jest", logo: logo("jest"), aliases: ["Jest"] },
  { name: "Qt", logo: logo("qt"), aliases: ["PyQt6"] },
];
