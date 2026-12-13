import { connection } from 'next/server'
import { getAllCertificates } from '@/app/(home)/actions/CertificateActions'
import CertificateCarousel, { type CertificateItem } from './CertificateCarousel'

export default async function Certificates() {
    await connection()
    const records = await getAllCertificates()
    const certificates: CertificateItem[] = records.map((certificate) => ({
        _id: certificate._id,
        tite: certificate.tite,
        org: certificate.org,
        banner: certificate.banner,
        date: new Date(certificate.date).toISOString(),
        url: certificate.url ?? '',
    }))

    return (
        <section id="certificates" className="scroll-mt-24 w-full py-20 flex flex-col gap-20">
            <div className="flex flex-col gap-4">
                <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                    Certifications
                </h4>
                <h2 className="text-4xl text-text font-semibold capitalize">verified credentials.</h2>
            </div>
            <CertificateCarousel certificates={certificates} />
        </section>
    )
}
