<?php

namespace App\Services;

final class Transcript
{
    public const CHUNKS = 4;

    /** A real, small PDF assembled from a fixed sample, never a user's file. */
    public static function bytes(): string
    {
        $lines = [
            'FMCU   /   Undergraduate admissions',
            'Sample transcript   /   Not an academic credential',
            'Computer Science      91',
            'Mathematics                 88',
            'English                         84',
            'Physics                         89',
            'For admission workflow testing only.',
        ];
        $stream = "BT /F 15 Tf 65 735 Td 42 TL\n";
        foreach ($lines as $line) {
            $stream .= "($line) Tj T*\n";
        }
        $stream .= "ET\n";
        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F 4 0 R >> >> /Contents 5 0 R >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            '<< /Length '.strlen($stream)." >>\nstream\n".$stream.'endstream',
        ];
        $pdf = "%PDF-1.4\n";
        $offsets = '';
        foreach ($objects as $i => $obj) {
            $offsets .= sprintf("%010d 00000 n \n", strlen($pdf));
            $pdf .= ($i + 1)." 0 obj\n$obj\nendobj\n";
        }
        $pos = strlen($pdf);

        return $pdf."xref\n0 6\n0000000000 65535 f \n".$offsets."trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n$pos\n%%EOF\n";
    }

    public static function parts(): array
    {
        $bytes = self::bytes();

        return str_split($bytes, (int) ceil(strlen($bytes) / self::CHUNKS));
    }
}
