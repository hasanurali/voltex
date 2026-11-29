interface PostUploadProgressProps {
    files: File[];
    progressByFile: number[];
};

const PostUploadProgress = ({ files, progressByFile }: PostUploadProgressProps) => {

    const totalSize = files.reduce((total, file) => total + file.size, 0);
    const percent = totalSize > 0 ?
        Math.round(files.reduce((total, file, index) => total + file.size * (progressByFile[index] ?? 0) / 100, 0) / totalSize * 100)
        :
        0;

    return (
        <div className="mt-3 sm:ml-14">
            <div className="mb-1 flex justify-between text-xs text-gray-500">
                <span>Uploading media</span>
                <span>{percent}%</span>
            </div>
            <div
                role="progressbar"
                aria-label="Media upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="h-1.5 overflow-hidden rounded-full bg-gray-100"
            >
                <div className="h-full rounded-full bg-sky-600 transition-[width] duration-200" style={{ width: `${percent}%` }} />
            </div>
        </div>
    );
};

export default PostUploadProgress;