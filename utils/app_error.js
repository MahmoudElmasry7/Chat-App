class AppError extends Error {
    constructor(message , statuscode , statustext){
        super(message)
        this.statuscode = statuscode
        this.statustext = statustext
    }

    static create(message , statuscode , statustext){
        return new AppError(message , statuscode , statustext)
    }
}

export default AppError