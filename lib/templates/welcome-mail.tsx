import { styles } from "./styles";


export function WelcomeEmail({
     name 
    }: { name: string }) {
    
    return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logo}>Lawluxe Nails</div>

        <h1 style={styles.heading}>Welcome, {name} 💅</h1>

        <p style={styles.text}>
          We&apos;re excited to have you at Lawluxe Nails — where beauty meets precision.
          Get ready to experience premium nail care and stunning designs tailored just for you.
        </p>

        <a href={`${process.env.NEXT_PUBLIC_APP_URL}/shop`} style={styles.button}>
          Explore Our Collection
        </a>

        <p style={styles.footer}>
          You&apos;re receiving this because you signed up for Lawluxe Nails.
        </p>
      </div>
    </div>
  )
}

export default WelcomeEmail;