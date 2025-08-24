export class ASWorkflowInfo{
    private title: string;
    private summary: string;
    private description: string;
    private version: string;
    
    public setTitle = (title: string) => {
        this.title = title;
    }

    public getTitle = ()=> {
        return this.title
    }

    public setSummary = (summary: string) => {
        this.summary = summary;
    }

    public getSummary = () => {
        return this.summary
    }

    public setDescription = (description: string) => {
        this.description = description
    }

    public getDescription = () => {
        return this.description;
    }

    public setVersion = (version: string) => {
        this.version = version
    }

    public getVersion = () => {
        return this.version;
    }

}